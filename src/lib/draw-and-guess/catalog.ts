export const CATEGORIES = [
  "Animals",
  "Flowers",
  "Bugs",
  "Vehicles",
  "Food",
  "Objects",
  "Movies",
  "Sports",
  "Professions",
  "Places",
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface GuessItem {
  id: string;
  title: string;
  category: Category;
  svg: string;
}

export const GUESS_CATALOG: readonly GuessItem[] = [
  {
    "id": "animal-cat",
    "title": "Cat",
    "category": "Animals",
    "svg": "/draw-and-guess/animal-cat.jpg"
  },
  {
    "id": "animal-dog",
    "title": "Dog",
    "category": "Animals",
    "svg": "/draw-and-guess/animal-dog.jpg"
  },
  {
    "id": "animal-elephant",
    "title": "Elephant",
    "category": "Animals",
    "svg": "/draw-and-guess/animal-elephant.jpg"
  },
  {
    "id": "animal-penguin",
    "title": "Penguin",
    "category": "Animals",
    "svg": "/draw-and-guess/animal-penguin.jpg"
  },
  {
    "id": "animal-lion",
    "title": "Lion",
    "category": "Animals",
    "svg": "/draw-and-guess/animal-lion.jpg"
  },
  {
    "id": "animal-giraffe",
    "title": "Giraffe",
    "category": "Animals",
    "svg": "/draw-and-guess/animal-giraffe.jpg"
  },
  {
    "id": "animal-panda",
    "title": "Panda",
    "category": "Animals",
    "svg": "/draw-and-guess/animal-panda.jpg"
  },
  {
    "id": "animal-octopus",
    "title": "Octopus",
    "category": "Animals",
    "svg": "/draw-and-guess/animal-octopus.jpg"
  },
  {
    "id": "animal-owl",
    "title": "Owl",
    "category": "Animals",
    "svg": "/draw-and-guess/animal-owl.jpg"
  },
  {
    "id": "animal-dolphin",
    "title": "Dolphin",
    "category": "Animals",
    "svg": "/draw-and-guess/animal-dolphin.jpg"
  },
  {
    "id": "animal-fox",
    "title": "Fox",
    "category": "Animals",
    "svg": "/draw-and-guess/animal-fox.jpg"
  },
  {
    "id": "animal-peacock",
    "title": "Peacock",
    "category": "Animals",
    "svg": "/draw-and-guess/animal-peacock.jpg"
  },
  {
    "id": "animal-turtle",
    "title": "Turtle",
    "category": "Animals",
    "svg": "/draw-and-guess/animal-turtle.jpg"
  },
  {
    "id": "animal-kangaroo",
    "title": "Kangaroo",
    "category": "Animals",
    "svg": "/draw-and-guess/animal-kangaroo.jpg"
  },
  {
    "id": "animal-flamingo",
    "title": "Flamingo",
    "category": "Animals",
    "svg": "/draw-and-guess/animal-flamingo.jpg"
  },
  {
    "id": "animal-koala",
    "title": "Koala",
    "category": "Animals",
    "svg": "/draw-and-guess/animal-koala.jpg"
  },
  {
    "id": "animal-tiger",
    "title": "Tiger",
    "category": "Animals",
    "svg": "/draw-and-guess/animal-tiger.jpg"
  },
  {
    "id": "animal-zebra",
    "title": "Zebra",
    "category": "Animals",
    "svg": "/draw-and-guess/animal-zebra.jpg"
  },
  {
    "id": "animal-horse",
    "title": "Horse",
    "category": "Animals",
    "svg": "/draw-and-guess/animal-horse.jpg"
  },
  {
    "id": "animal-rabbit",
    "title": "Rabbit",
    "category": "Animals",
    "svg": "/draw-and-guess/animal-rabbit.jpg"
  },
  {
    "id": "flower-rose",
    "title": "Rose",
    "category": "Flowers",
    "svg": "/draw-and-guess/flower-rose.jpg"
  },
  {
    "id": "flower-sunflower",
    "title": "Sunflower",
    "category": "Flowers",
    "svg": "/draw-and-guess/flower-sunflower.jpg"
  },
  {
    "id": "flower-lily",
    "title": "Lily",
    "category": "Flowers",
    "svg": "/draw-and-guess/flower-lily.jpg"
  },
  {
    "id": "flower-dandelion",
    "title": "Dandelion",
    "category": "Flowers",
    "svg": "/draw-and-guess/flower-dandelion.jpg"
  },
  {
    "id": "flower-lavender",
    "title": "Lavender",
    "category": "Flowers",
    "svg": "/draw-and-guess/flower-lavender.jpg"
  },
  {
    "id": "flower-marigold",
    "title": "Marigold",
    "category": "Flowers",
    "svg": "/draw-and-guess/flower-marigold.jpg"
  },
  {
    "id": "flower-cherry",
    "title": "Cherry Blossom",
    "category": "Flowers",
    "svg": "/draw-and-guess/flower-cherry.jpg"
  },
  {
    "id": "flower-poppy",
    "title": "Poppy",
    "category": "Flowers",
    "svg": "/draw-and-guess/flower-poppy.jpg"
  },
  {
    "id": "flower-daffodil",
    "title": "Daffodil",
    "category": "Flowers",
    "svg": "/draw-and-guess/flower-daffodil.jpg"
  },
  {
    "id": "flower-carnation",
    "title": "Carnation",
    "category": "Flowers",
    "svg": "/draw-and-guess/flower-carnation.jpg"
  },
  {
    "id": "flower-peony",
    "title": "Peony",
    "category": "Flowers",
    "svg": "/draw-and-guess/flower-peony.jpg"
  },
  {
    "id": "flower-jasmine",
    "title": "Jasmine",
    "category": "Flowers",
    "svg": "/draw-and-guess/flower-jasmine.jpg"
  },
  {
    "id": "flower-iris",
    "title": "Iris Flower",
    "category": "Flowers",
    "svg": "/draw-and-guess/flower-iris.jpg"
  },
  {
    "id": "bug-butterfly",
    "title": "Butterfly",
    "category": "Bugs",
    "svg": "/draw-and-guess/bug-butterfly.jpg"
  },
  {
    "id": "bug-ladybug",
    "title": "Ladybug",
    "category": "Bugs",
    "svg": "/draw-and-guess/bug-ladybug.jpg"
  },
  {
    "id": "bug-honeybee",
    "title": "Honeybee",
    "category": "Bugs",
    "svg": "/draw-and-guess/bug-honeybee.jpg"
  },
  {
    "id": "bug-dragonfly",
    "title": "Dragonfly",
    "category": "Bugs",
    "svg": "/draw-and-guess/bug-dragonfly.jpg"
  },
  {
    "id": "bug-ant",
    "title": "Ant",
    "category": "Bugs",
    "svg": "/draw-and-guess/bug-ant.jpg"
  },
  {
    "id": "bug-grasshopper",
    "title": "Grasshopper",
    "category": "Bugs",
    "svg": "/draw-and-guess/bug-grasshopper.jpg"
  },
  {
    "id": "bug-beetle",
    "title": "Beetle",
    "category": "Bugs",
    "svg": "/draw-and-guess/bug-beetle.jpg"
  },
  {
    "id": "bug-mantis",
    "title": "Praying Mantis",
    "category": "Bugs",
    "svg": "/draw-and-guess/bug-mantis.jpg"
  },
  {
    "id": "bug-caterpillar",
    "title": "Caterpillar",
    "category": "Bugs",
    "svg": "/draw-and-guess/bug-caterpillar.jpg"
  },
  {
    "id": "bug-firefly",
    "title": "Firefly",
    "category": "Bugs",
    "svg": "/draw-and-guess/bug-firefly.jpg"
  },
  {
    "id": "bug-mosquito",
    "title": "Mosquito",
    "category": "Bugs",
    "svg": "/draw-and-guess/bug-mosquito.jpg"
  },
  {
    "id": "bug-cockroach",
    "title": "Cockroach",
    "category": "Bugs",
    "svg": "/draw-and-guess/bug-cockroach.jpg"
  },
  {
    "id": "bug-moth",
    "title": "Moth",
    "category": "Bugs",
    "svg": "/draw-and-guess/bug-moth.jpg"
  },
  {
    "id": "bug-bumblebee",
    "title": "Bumblebee",
    "category": "Bugs",
    "svg": "/draw-and-guess/bug-bumblebee.jpg"
  },
  {
    "id": "bug-cricket",
    "title": "Cricket",
    "category": "Bugs",
    "svg": "/draw-and-guess/bug-cricket.jpg"
  },
  {
    "id": "bug-stagbeetle",
    "title": "Stag Beetle",
    "category": "Bugs",
    "svg": "/draw-and-guess/bug-stagbeetle.jpg"
  },
  {
    "id": "bug-cicada",
    "title": "Cicada",
    "category": "Bugs",
    "svg": "/draw-and-guess/bug-cicada.jpg"
  },
  {
    "id": "bug-stick",
    "title": "Stick Insect",
    "category": "Bugs",
    "svg": "/draw-and-guess/bug-stick.jpg"
  },
  {
    "id": "veh-rocket",
    "title": "Rocket",
    "category": "Vehicles",
    "svg": "/draw-and-guess/veh-rocket.jpg"
  },
  {
    "id": "veh-airplane",
    "title": "Airplane",
    "category": "Vehicles",
    "svg": "/draw-and-guess/veh-airplane.jpg"
  },
  {
    "id": "veh-bicycle",
    "title": "Bicycle",
    "category": "Vehicles",
    "svg": "/draw-and-guess/veh-bicycle.jpg"
  },
  {
    "id": "veh-sailboat",
    "title": "Sailboat",
    "category": "Vehicles",
    "svg": "/draw-and-guess/veh-sailboat.jpg"
  },
  {
    "id": "veh-train",
    "title": "Train",
    "category": "Vehicles",
    "svg": "/draw-and-guess/veh-train.jpg"
  },
  {
    "id": "veh-submarine",
    "title": "Submarine",
    "category": "Vehicles",
    "svg": "/draw-and-guess/veh-submarine.jpg"
  },
  {
    "id": "veh-balloon",
    "title": "Hot Air Balloon",
    "category": "Vehicles",
    "svg": "/draw-and-guess/veh-balloon.jpg"
  },
  {
    "id": "veh-firetruck",
    "title": "Fire Truck",
    "category": "Vehicles",
    "svg": "/draw-and-guess/veh-firetruck.jpg"
  },
  {
    "id": "veh-police",
    "title": "Police Car",
    "category": "Vehicles",
    "svg": "/draw-and-guess/veh-police.jpg"
  },
  {
    "id": "veh-bus",
    "title": "School Bus",
    "category": "Vehicles",
    "svg": "/draw-and-guess/veh-bus.jpg"
  },
  {
    "id": "veh-helicopter",
    "title": "Helicopter",
    "category": "Vehicles",
    "svg": "/draw-and-guess/veh-helicopter.jpg"
  },
  {
    "id": "veh-motorcycle",
    "title": "Motorcycle",
    "category": "Vehicles",
    "svg": "/draw-and-guess/veh-motorcycle.jpg"
  },
  {
    "id": "veh-cruise",
    "title": "Cruise Ship",
    "category": "Vehicles",
    "svg": "/draw-and-guess/veh-cruise.jpg"
  },
  {
    "id": "veh-tractor",
    "title": "Tractor",
    "category": "Vehicles",
    "svg": "/draw-and-guess/veh-tractor.jpg"
  },
  {
    "id": "veh-scooter",
    "title": "Scooter",
    "category": "Vehicles",
    "svg": "/draw-and-guess/veh-scooter.jpg"
  },
  {
    "id": "veh-ambulance",
    "title": "Ambulance",
    "category": "Vehicles",
    "svg": "/draw-and-guess/veh-ambulance.jpg"
  },
  {
    "id": "veh-kayak",
    "title": "Kayak",
    "category": "Vehicles",
    "svg": "/draw-and-guess/veh-kayak.jpg"
  },
  {
    "id": "veh-yacht",
    "title": "Yacht",
    "category": "Vehicles",
    "svg": "/draw-and-guess/veh-yacht.jpg"
  },
  {
    "id": "veh-taxi",
    "title": "Taxi Cab",
    "category": "Vehicles",
    "svg": "/draw-and-guess/veh-taxi.jpg"
  },
  {
    "id": "veh-rickshaw",
    "title": "Auto Rickshaw",
    "category": "Vehicles",
    "svg": "/draw-and-guess/veh-rickshaw.jpg"
  },
  {
    "id": "food-pizza",
    "title": "Pizza",
    "category": "Food",
    "svg": "/draw-and-guess/food-pizza.jpg"
  },
  {
    "id": "food-burger",
    "title": "Burger",
    "category": "Food",
    "svg": "/draw-and-guess/food-burger.jpg"
  },
  {
    "id": "food-icecream",
    "title": "Ice Cream Cone",
    "category": "Food",
    "svg": "/draw-and-guess/food-icecream.jpg"
  },
  {
    "id": "food-watermelon",
    "title": "Watermelon",
    "category": "Food",
    "svg": "/draw-and-guess/food-watermelon.jpg"
  },
  {
    "id": "food-donut",
    "title": "Donut",
    "category": "Food",
    "svg": "/draw-and-guess/food-donut.jpg"
  },
  {
    "id": "food-sushi",
    "title": "Sushi",
    "category": "Food",
    "svg": "/draw-and-guess/food-sushi.jpg"
  },
  {
    "id": "food-cake",
    "title": "Birthday Cake",
    "category": "Food",
    "svg": "/draw-and-guess/food-cake.jpg"
  },
  {
    "id": "food-taco",
    "title": "Taco",
    "category": "Food",
    "svg": "/draw-and-guess/food-taco.jpg"
  },
  {
    "id": "food-croissant",
    "title": "Croissant",
    "category": "Food",
    "svg": "/draw-and-guess/food-croissant.jpg"
  },
  {
    "id": "food-pancakes",
    "title": "Pancakes",
    "category": "Food",
    "svg": "/draw-and-guess/food-pancakes.jpg"
  },
  {
    "id": "food-popcorn",
    "title": "Popcorn",
    "category": "Food",
    "svg": "/draw-and-guess/food-popcorn.jpg"
  },
  {
    "id": "food-pineapple",
    "title": "Pineapple",
    "category": "Food",
    "svg": "/draw-and-guess/food-pineapple.jpg"
  },
  {
    "id": "food-avocado",
    "title": "Avocado",
    "category": "Food",
    "svg": "/draw-and-guess/food-avocado.jpg"
  },
  {
    "id": "food-cupcake",
    "title": "Cupcake",
    "category": "Food",
    "svg": "/draw-and-guess/food-cupcake.jpg"
  },
  {
    "id": "food-pretzel",
    "title": "Pretzel",
    "category": "Food",
    "svg": "/draw-and-guess/food-pretzel.jpg"
  },
  {
    "id": "food-strawberry",
    "title": "Strawberry",
    "category": "Food",
    "svg": "/draw-and-guess/food-strawberry.jpg"
  },
  {
    "id": "food-apple",
    "title": "Apple",
    "category": "Food",
    "svg": "/draw-and-guess/food-apple.jpg"
  },
  {
    "id": "food-banana",
    "title": "Banana",
    "category": "Food",
    "svg": "/draw-and-guess/food-banana.jpg"
  },
  {
    "id": "food-lemon",
    "title": "Lemon",
    "category": "Food",
    "svg": "/draw-and-guess/food-lemon.jpg"
  },
  {
    "id": "food-carrot",
    "title": "Carrot",
    "category": "Food",
    "svg": "/draw-and-guess/food-carrot.jpg"
  },
  {
    "id": "food-cheese",
    "title": "Cheese",
    "category": "Food",
    "svg": "/draw-and-guess/food-cheese.jpg"
  },
  {
    "id": "obj-camera",
    "title": "Camera",
    "category": "Objects",
    "svg": "/draw-and-guess/obj-camera.jpg"
  },
  {
    "id": "obj-umbrella",
    "title": "Umbrella",
    "category": "Objects",
    "svg": "/draw-and-guess/obj-umbrella.jpg"
  },
  {
    "id": "obj-clock",
    "title": "Alarm Clock",
    "category": "Objects",
    "svg": "/draw-and-guess/obj-clock.jpg"
  },
  {
    "id": "obj-key",
    "title": "Key",
    "category": "Objects",
    "svg": "/draw-and-guess/obj-key.jpg"
  },
  {
    "id": "obj-lightbulb",
    "title": "Light Bulb",
    "category": "Objects",
    "svg": "/draw-and-guess/obj-lightbulb.jpg"
  },
  {
    "id": "obj-telescope",
    "title": "Telescope",
    "category": "Objects",
    "svg": "/draw-and-guess/obj-telescope.jpg"
  },
  {
    "id": "obj-compass",
    "title": "Compass",
    "category": "Objects",
    "svg": "/draw-and-guess/obj-compass.jpg"
  },
  {
    "id": "obj-backpack",
    "title": "Backpack",
    "category": "Objects",
    "svg": "/draw-and-guess/obj-backpack.jpg"
  },
  {
    "id": "obj-microscope",
    "title": "Microscope",
    "category": "Objects",
    "svg": "/draw-and-guess/obj-microscope.jpg"
  },
  {
    "id": "obj-headphones",
    "title": "Headphones",
    "category": "Objects",
    "svg": "/draw-and-guess/obj-headphones.jpg"
  },
  {
    "id": "obj-typewriter",
    "title": "Typewriter",
    "category": "Objects",
    "svg": "/draw-and-guess/obj-typewriter.jpg"
  },
  {
    "id": "obj-lantern",
    "title": "Lantern",
    "category": "Objects",
    "svg": "/draw-and-guess/obj-lantern.jpg"
  },
  {
    "id": "obj-hourglass",
    "title": "Hourglass",
    "category": "Objects",
    "svg": "/draw-and-guess/obj-hourglass.jpg"
  },
  {
    "id": "obj-violin",
    "title": "Violin",
    "category": "Objects",
    "svg": "/draw-and-guess/obj-violin.jpg"
  },
  {
    "id": "obj-piano",
    "title": "Piano",
    "category": "Objects",
    "svg": "/draw-and-guess/obj-piano.jpg"
  },
  {
    "id": "obj-sunglasses",
    "title": "Sunglasses",
    "category": "Objects",
    "svg": "/draw-and-guess/obj-sunglasses.jpg"
  },
  {
    "id": "obj-watch",
    "title": "Wristwatch",
    "category": "Objects",
    "svg": "/draw-and-guess/obj-watch.jpg"
  },
  {
    "id": "obj-scissors",
    "title": "Scissors",
    "category": "Objects",
    "svg": "/draw-and-guess/obj-scissors.jpg"
  },
  {
    "id": "obj-chair",
    "title": "Chair",
    "category": "Objects",
    "svg": "/draw-and-guess/obj-chair.jpg"
  },
  {
    "id": "obj-mug",
    "title": "Coffee Mug",
    "category": "Objects",
    "svg": "/draw-and-guess/obj-mug.jpg"
  },
  {
    "id": "obj-candle",
    "title": "Candle",
    "category": "Objects",
    "svg": "/draw-and-guess/obj-candle.jpg"
  },
  {
    "id": "mov-clapper",
    "title": "Clapperboard",
    "category": "Movies",
    "svg": "/draw-and-guess/mov-clapper.jpg"
  },
  {
    "id": "mov-projector",
    "title": "Projector",
    "category": "Movies",
    "svg": "/draw-and-guess/mov-projector.jpg"
  },
  {
    "id": "mov-crown",
    "title": "Crown",
    "category": "Movies",
    "svg": "/draw-and-guess/mov-crown.jpg"
  },
  {
    "id": "mov-pirate",
    "title": "Pirate Ship",
    "category": "Movies",
    "svg": "/draw-and-guess/mov-pirate.jpg"
  },
  {
    "id": "mov-castle",
    "title": "Castle",
    "category": "Movies",
    "svg": "/draw-and-guess/mov-castle.jpg"
  },
  {
    "id": "mov-robot",
    "title": "Robot",
    "category": "Movies",
    "svg": "/draw-and-guess/mov-robot.jpg"
  },
  {
    "id": "mov-trex",
    "title": "Dinosaur",
    "category": "Movies",
    "svg": "/draw-and-guess/mov-trex.jpg"
  },
  {
    "id": "mov-spacesuit",
    "title": "Astronaut Suit",
    "category": "Movies",
    "svg": "/draw-and-guess/mov-spacesuit.jpg"
  },
  {
    "id": "mov-treasure",
    "title": "Treasure Chest",
    "category": "Movies",
    "svg": "/draw-and-guess/mov-treasure.jpg"
  },
  {
    "id": "mov-batmobile",
    "title": "Batmobile",
    "category": "Movies",
    "svg": "/draw-and-guess/mov-batmobile.jpg"
  },
  {
    "id": "mov-darth",
    "title": "Darth Vader Helmet",
    "category": "Movies",
    "svg": "/draw-and-guess/mov-darth.jpg"
  },
  {
    "id": "mov-shield",
    "title": "Shield",
    "category": "Movies",
    "svg": "/draw-and-guess/mov-shield.jpg"
  },
  {
    "id": "spt-soccer",
    "title": "Soccer Ball",
    "category": "Sports",
    "svg": "/draw-and-guess/spt-soccer.jpg"
  },
  {
    "id": "spt-basketball",
    "title": "Basketball",
    "category": "Sports",
    "svg": "/draw-and-guess/spt-basketball.jpg"
  },
  {
    "id": "spt-tennis",
    "title": "Tennis Ball",
    "category": "Sports",
    "svg": "/draw-and-guess/spt-tennis.jpg"
  },
  {
    "id": "spt-medal",
    "title": "Gold Medal",
    "category": "Sports",
    "svg": "/draw-and-guess/spt-medal.jpg"
  },
  {
    "id": "spt-boxing",
    "title": "Boxing Glove",
    "category": "Sports",
    "svg": "/draw-and-guess/spt-boxing.jpg"
  },
  {
    "id": "spt-skateboard",
    "title": "Skateboard",
    "category": "Sports",
    "svg": "/draw-and-guess/spt-skateboard.jpg"
  },
  {
    "id": "spt-baseball",
    "title": "Baseball",
    "category": "Sports",
    "svg": "/draw-and-guess/spt-baseball.jpg"
  },
  {
    "id": "spt-bowling",
    "title": "Bowling Ball",
    "category": "Sports",
    "svg": "/draw-and-guess/spt-bowling.jpg"
  },
  {
    "id": "spt-archery",
    "title": "Bow and Arrow",
    "category": "Sports",
    "svg": "/draw-and-guess/spt-archery.jpg"
  },
  {
    "id": "spt-golf",
    "title": "Golf Ball",
    "category": "Sports",
    "svg": "/draw-and-guess/spt-golf.jpg"
  },
  {
    "id": "spt-surfboard",
    "title": "Surfboard",
    "category": "Sports",
    "svg": "/draw-and-guess/spt-surfboard.jpg"
  },
  {
    "id": "spt-helmet",
    "title": "Bicycle Helmet",
    "category": "Sports",
    "svg": "/draw-and-guess/spt-helmet.jpg"
  },
  {
    "id": "spt-dumbbell",
    "title": "Dumbbell",
    "category": "Sports",
    "svg": "/draw-and-guess/spt-dumbbell.jpg"
  },
  {
    "id": "spt-shuttlecock",
    "title": "Shuttlecock",
    "category": "Sports",
    "svg": "/draw-and-guess/spt-shuttlecock.jpg"
  },
  {
    "id": "pro-astronaut",
    "title": "Astronaut",
    "category": "Professions",
    "svg": "/draw-and-guess/pro-astronaut.jpg"
  },
  {
    "id": "pro-chef",
    "title": "Chef Hat",
    "category": "Professions",
    "svg": "/draw-and-guess/pro-chef.jpg"
  },
  {
    "id": "pro-firefighter",
    "title": "Firefighter Helmet",
    "category": "Professions",
    "svg": "/draw-and-guess/pro-firefighter.jpg"
  },
  {
    "id": "pro-stethoscope",
    "title": "Stethoscope",
    "category": "Professions",
    "svg": "/draw-and-guess/pro-stethoscope.jpg"
  },
  {
    "id": "pro-paintbrush",
    "title": "Paintbrush",
    "category": "Professions",
    "svg": "/draw-and-guess/pro-paintbrush.jpg"
  },
  {
    "id": "pro-magnifying",
    "title": "Magnifying Glass",
    "category": "Professions",
    "svg": "/draw-and-guess/pro-magnifying.jpg"
  },
  {
    "id": "pro-wrench",
    "title": "Wrench",
    "category": "Professions",
    "svg": "/draw-and-guess/pro-wrench.jpg"
  },
  {
    "id": "pro-gavel",
    "title": "Judge Gavel",
    "category": "Professions",
    "svg": "/draw-and-guess/pro-gavel.jpg"
  },
  {
    "id": "pro-hammer",
    "title": "Hammer",
    "category": "Professions",
    "svg": "/draw-and-guess/pro-hammer.jpg"
  },
  {
    "id": "pro-binoculars",
    "title": "Binoculars",
    "category": "Professions",
    "svg": "/draw-and-guess/pro-binoculars.jpg"
  },
  {
    "id": "pro-microphone",
    "title": "Microphone",
    "category": "Professions",
    "svg": "/draw-and-guess/pro-microphone.jpg"
  },
  {
    "id": "pro-megaphone",
    "title": "Megaphone",
    "category": "Professions",
    "svg": "/draw-and-guess/pro-megaphone.jpg"
  },
  {
    "id": "pro-hardhat",
    "title": "Hard Hat",
    "category": "Professions",
    "svg": "/draw-and-guess/pro-hardhat.jpg"
  },
  {
    "id": "pro-briefcase",
    "title": "Briefcase",
    "category": "Professions",
    "svg": "/draw-and-guess/pro-briefcase.jpg"
  },
  {
    "id": "plc-eiffel",
    "title": "Eiffel Tower",
    "category": "Places",
    "svg": "/draw-and-guess/plc-eiffel.jpg"
  },
  {
    "id": "plc-lighthouse",
    "title": "Lighthouse",
    "category": "Places",
    "svg": "/draw-and-guess/plc-lighthouse.jpg"
  },
  {
    "id": "plc-pyramid",
    "title": "Pyramid",
    "category": "Places",
    "svg": "/draw-and-guess/plc-pyramid.jpg"
  },
  {
    "id": "plc-tent",
    "title": "Camping Tent",
    "category": "Places",
    "svg": "/draw-and-guess/plc-tent.jpg"
  },
  {
    "id": "plc-ferris",
    "title": "Ferris Wheel",
    "category": "Places",
    "svg": "/draw-and-guess/plc-ferris.jpg"
  },
  {
    "id": "plc-tajmahal",
    "title": "Taj Mahal",
    "category": "Places",
    "svg": "/draw-and-guess/plc-tajmahal.jpg"
  },
  {
    "id": "plc-bridge",
    "title": "Bridge",
    "category": "Places",
    "svg": "/draw-and-guess/plc-bridge.jpg"
  },
  {
    "id": "plc-igloo",
    "title": "Igloo",
    "category": "Places",
    "svg": "/draw-and-guess/plc-igloo.jpg"
  },
  {
    "id": "plc-windmill",
    "title": "Windmill",
    "category": "Places",
    "svg": "/draw-and-guess/plc-windmill.jpg"
  },
  {
    "id": "plc-pagoda",
    "title": "Pagoda",
    "category": "Places",
    "svg": "/draw-and-guess/plc-pagoda.jpg"
  },
  {
    "id": "plc-colosseum",
    "title": "Colosseum",
    "category": "Places",
    "svg": "/draw-and-guess/plc-colosseum.jpg"
  },
  {
    "id": "plc-statue",
    "title": "Statue of Liberty",
    "category": "Places",
    "svg": "/draw-and-guess/plc-statue.jpg"
  }
];
