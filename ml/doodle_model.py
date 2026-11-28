from pathlib import Path
import urllib.request

import torch
import torch.nn as nn
import torch.nn.functional as F

CHECKPOINT_URLS: dict[str, str] = {
    "improved.bin": "https://huggingface.co/gyrojeff/Anime2Sketch/resolve/main/improved.bin",
    "sk_model.pth": "https://huggingface.co/lllyasviel/Annotators/resolve/main/sk_model.pth",
}


def ensure_checkpoint(path: Path) -> Path:
    """Download a known pretrained checkpoint on demand if missing after a fresh clone."""
    if path.is_file():
        return path
    url = CHECKPOINT_URLS.get(path.name)
    if url is None:
        return path
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp_path = path.with_suffix(f"{path.suffix}.part")
    urllib.request.urlretrieve(url, tmp_path)
    tmp_path.replace(path)
    return path


class ResidualBlock(nn.Module):
    def __init__(self, in_features: int):
        super().__init__()
        self.conv_block = nn.Sequential(
            nn.ReflectionPad2d(1),
            nn.Conv2d(in_features, in_features, 3),
            nn.InstanceNorm2d(in_features),
            nn.ReLU(inplace=True),
            nn.ReflectionPad2d(1),
            nn.Conv2d(in_features, in_features, 3),
            nn.InstanceNorm2d(in_features),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return x + self.conv_block(x)


class DoodleGenerator(nn.Module):
    """ResNet-based photo-to-line-drawing generator (3 residual blocks)."""

    def __init__(self, input_nc: int = 3, output_nc: int = 1, n_residual_blocks: int = 3):
        super().__init__()

        self.model0 = nn.Sequential(
            nn.ReflectionPad2d(3),
            nn.Conv2d(input_nc, 64, 7),
            nn.InstanceNorm2d(64),
            nn.ReLU(inplace=True),
        )

        model1: list[nn.Module] = []
        in_features = 64
        out_features = in_features * 2
        for _ in range(2):
            model1 += [
                nn.Conv2d(in_features, out_features, 3, stride=2, padding=1),
                nn.InstanceNorm2d(out_features),
                nn.ReLU(inplace=True),
            ]
            in_features = out_features
            out_features = in_features * 2
        self.model1 = nn.Sequential(*model1)

        self.model2 = nn.Sequential(
            *[ResidualBlock(in_features) for _ in range(n_residual_blocks)]
        )

        model3: list[nn.Module] = []
        out_features = in_features // 2
        for _ in range(2):
            model3 += [
                nn.ConvTranspose2d(
                    in_features, out_features, 3, stride=2, padding=1, output_padding=1
                ),
                nn.InstanceNorm2d(out_features),
                nn.ReLU(inplace=True),
            ]
            in_features = out_features
            out_features = in_features // 2
        self.model3 = nn.Sequential(*model3)

        self.model4 = nn.Sequential(
            nn.ReflectionPad2d(3),
            nn.Conv2d(64, output_nc, 7),
            nn.Sigmoid(),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        out = self.model0(x)
        out = self.model1(out)
        out = self.model2(out)
        out = self.model3(out)
        return self.model4(out)


class Smooth(nn.Module):
    """Separable 3x3 binomial smoothing layer used by improved Anime2Sketch upsampling."""

    def __init__(self) -> None:
        super().__init__()
        kernel = torch.tensor([[[[1, 2, 1], [2, 4, 2], [1, 2, 1]]]], dtype=torch.float32) / 16.0
        self.register_buffer("kernel", kernel)
        self.pad = nn.ReplicationPad2d(1)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return F.conv2d(self.pad(x), self.kernel.expand(x.shape[1], -1, -1, -1), groups=x.shape[1])


class Upsample(nn.Module):
    """Artifact-free bilinear + smoothing + ConvNeXt MLP upsampling block."""

    def __init__(self, inc: int, outc: int, scale_factor: int = 2) -> None:
        super().__init__()
        self.up = nn.Upsample(scale_factor=scale_factor, mode="bilinear", align_corners=False)
        self.smooth = Smooth()
        self.conv = nn.Conv2d(inc, outc, kernel_size=3, stride=1, padding=1)
        self.mlp = nn.Sequential(
            nn.Conv2d(outc, 4 * outc, kernel_size=1),
            nn.GELU(),
            nn.Conv2d(4 * outc, outc, kernel_size=1),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        x = self.conv(self.smooth(self.up(x)))
        return self.mlp(x) + x


class UnetSkipBlock(nn.Module):
    """Recursive U-Net encoder/decoder block matching Anime2Sketch checkpoints."""

    def __init__(
        self,
        outer_nc: int,
        inner_nc: int,
        input_nc: int | None = None,
        submodule: nn.Module | None = None,
        outermost: bool = False,
        innermost: bool = False,
    ) -> None:
        super().__init__()
        self.outermost = outermost
        if input_nc is None:
            input_nc = outer_nc

        downconv = nn.Conv2d(input_nc, inner_nc, 4, 2, 1, bias=True)
        downrelu = nn.LeakyReLU(0.2, inplace=True)
        downnorm = nn.InstanceNorm2d(inner_nc)
        uprelu = nn.ReLU(inplace=True)
        upnorm = nn.InstanceNorm2d(outer_nc)

        if innermost:
            upconv = nn.ConvTranspose2d(inner_nc, outer_nc, 4, 2, 1, bias=True)
            layers: list[nn.Module] = [downrelu, downconv, uprelu, upconv, upnorm]
        elif outermost:
            upconv = nn.ConvTranspose2d(inner_nc * 2, outer_nc, 4, 2, 1)
            assert submodule is not None
            layers = [downconv, submodule, uprelu, upconv, nn.Tanh()]
        else:
            upconv = nn.ConvTranspose2d(inner_nc * 2, outer_nc, 4, 2, 1, bias=True)
            assert submodule is not None
            layers = [downrelu, downconv, downnorm, submodule, uprelu, upconv, upnorm]

        self.model = nn.Sequential(*layers)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        if self.outermost:
            return self.model(x)
        return torch.cat([x, self.model(x)], 1)


class Anime2SketchGenerator(nn.Module):
    """U-Net photo/illustration-to-sketch translator (`improved.bin` architecture)."""

    def __init__(self, input_nc: int = 3, output_nc: int = 1, ngf: int = 64) -> None:
        super().__init__()
        block: nn.Module = UnetSkipBlock(ngf * 8, ngf * 8, innermost=True)
        for _ in range(3):
            block = UnetSkipBlock(ngf * 8, ngf * 8, submodule=block)
        for out_ch, in_ch in [(ngf * 4, ngf * 8), (ngf * 2, ngf * 4), (ngf, ngf * 2)]:
            block = UnetSkipBlock(out_ch, in_ch, submodule=block)
        self.model = UnetSkipBlock(output_nc, ngf, input_nc=input_nc, submodule=block, outermost=True)

        # Replace inner transposed convolutions with resize + smooth + MLP blocks (`improved.bin`)
        cursor = self.model.model[1]
        for _ in range(6):
            conv_t = cursor.model[5]
            assert isinstance(conv_t, nn.ConvTranspose2d)
            cursor.model[5] = Upsample(conv_t.in_channels, conv_t.out_channels)
            cursor = cursor.model[3]

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.model(x)
