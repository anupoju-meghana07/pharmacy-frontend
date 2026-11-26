const medicinesData = [
  {
    id: "1",
    name: "Dolo 650",
    brand: "Micro Labs",
    category: "Pain Relief",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQGOUx6jILXnAtHPSIEAXc4Tn-mcQVEBswtNzQ-oh8wrw&s=10",
    description: "Paracetamol tablets commonly used for temporary relief of fever and mild to moderate pain.",
    dosageForm: "Tablet",
    strength: "650 mg",
    manufacturer: "Micro Labs Limited",
    expiryDate: "2027-12-31",
    price: 30,
    stock: 120,
    currency: "INR",
    rating: 4.8,
    highlight: "Fever Relief",
    features: [
      "Tablet form",
      "650 mg strength",
      "Pack of 15 tablets"
    ]
  },
  {
    id: "2",
    name: "Crocin Advance",
    brand: "Crocin",
    category: "Pain Relief",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRrCSN8k0iZ2Gti7wWEyAJrnaygQMv8pS9neMbwFSdxNg&s=10",
    description: "Paracetamol-based fast action medicine used for temporary relief of headaches, body pain and fever.",
    dosageForm: "Tablet",
    strength: "500 mg",
    manufacturer: "Haleon",
    expiryDate: "2027-10-31",
    price: 25,
    stock: 90,
    currency: "INR",
    rating: 4.6,
    highlight: "Pain Relief",
    features: [
      "Tablet form",
      "500 mg strength",
      "Pack of 15 tablets"
    ]
  },
  {
    id: "3",
    name: "Limcee Vitamin C",
    brand: "Abbott",
    category: "Vitamins",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSUZCxERn942hp1-XznKJNLcrbhzZZTHyDvfyjpv7Sk6Q&s=10",
    description: "Vitamin C chewable dietary supplement formulated for immune health support and skin vitality.",
    dosageForm: "Chewable Tablet",
    strength: "500 mg",
    manufacturer: "Abbott",
    expiryDate: "2027-08-31",
    price: 35,
    stock: 75,
    currency: "INR",
    rating: 4.7,
    highlight: "Vitamin Supplement",
    features: [
      "Chewable tablet",
      "500 mg strength",
      "Orange flavour"
    ]
  },
  {
    id: "4",
    name: "Cetirizine (Cetcip 10)",
    brand: "Cipla",
    category: "Allergy",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT3CvZMw5S-BAp76w6cNEWwaIHV6ZUIcA1N0XdUzSLHHA&s=10",
    description: "Non-drowsy antihistamine medicine used to relieve allergy symptoms such as runny nose, sneezing and hives.",
    dosageForm: "Tablet",
    strength: "10 mg",
    manufacturer: "Cipla Limited",
    expiryDate: "2027-09-30",
    price: 20,
    stock: 100,
    currency: "INR",
    rating: 4.5,
    highlight: "Allergy Care",
    features: [
      "Tablet form",
      "10 mg strength",
      "Pack of 10 tablets"
    ]
  },
  {
    id: "5",
    name: "Digene Antacid Chewable",
    brand: "Abbott",
    category: "Digestive Health",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRP5bCp5do5jbkKpwdLjtT33sztNNNTbPG4ykn3Y6rWuA&s=10",
    description: "Antacid chewable tablet providing dual action relief from acidity, heartburn, and gas discomfort.",
    dosageForm: "Tablet",
    strength: "Standard",
    manufacturer: "Abbott",
    expiryDate: "2027-11-30",
    price: 30,
    stock: 65,
    currency: "INR",
    rating: 4.6,
    highlight: "Digestive Care",
    features: [
      "Chewable tablet",
      "Mint flavour",
      "Pack of 15 tablets"
    ]
  },
  {
    id: "6",
    name: "Benadryl Cough Syrup",
    brand: "Benadryl",
    category: "Cough and Cold",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSQbHLuF_aJwJE3UFWWsAnF9Bo0t1QJdDFyIV3GjNSN7Q&s=10",
    description: "Effective clinical cough syrup formulated for soothing chest congestion and cough suppression.",
    dosageForm: "Syrup",
    strength: "100 ml",
    manufacturer: "Johnson & Johnson",
    expiryDate: "2027-07-31",
    price: 120,
    stock: 40,
    currency: "INR",
    rating: 4.5,
    highlight: "Cough Care",
    features: [
      "Syrup form",
      "Bottle packaging (100ml)",
      "Pediatric & adult formulation"
    ]
  },
  {
    id: "7",
    name: "ORS Electral Powder",
    brand: "Electral",
    category: "Hydration",
    image: "https://www.electral.in/images/products/prepeare-ors.png",
    description: "WHO-standard oral rehydration salts powder used to restore vital body fluids and electrolyte balance.",
    dosageForm: "Powder",
    strength: "21.8g Sachet",
    manufacturer: "FDC Limited",
    expiryDate: "2027-06-30",
    price: 22,
    stock: 85,
    currency: "INR",
    rating: 4.7,
    highlight: "Hydration Support",
    features: [
      "Powder form",
      "Single sachet 21.8g",
      "Mix with 1L drinking water"
    ]
  },
  {
    id: "9",
    name: "Vicks VapoRub",
    brand: "Vicks",
    category: "Personal Care",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ9a4sY_2ndQGfn-PjNpjAgmPuBYgqAAfjyXX2H4Qk-uA&s=10",
    description: "Topical vapour rub ointment with menthol, camphor and eucalyptus for instant cold and nasal relief.",
    dosageForm: "Ointment",
    strength: "50 ml",
    manufacturer: "Procter & Gamble",
    expiryDate: "2027-04-30",
    price: 75,
    stock: 45,
    currency: "INR",
    rating: 4.8,
    highlight: "Cold Care",
    features: [
      "Topical application",
      "Jar packaging (50g)",
      "Fast vapour inhalation relief"
    ]
  },
  {
    id: "10",
    name: "Becosules Z Capsules",
    brand: "Pfizer",
    category: "Vitamins",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRZ3WS2pmjrcdfpTciH8rU86h1U3ZIn4mdJceTYZHenDw&s=10",
    description: "Essential Vitamin B-complex and Zinc formulation for vitality, cellular energy and mouth ulcer relief.",
    dosageForm: "Capsule",
    strength: "B-Complex + Zinc",
    manufacturer: "Pfizer",
    expiryDate: "2027-03-31",
    price: 45,
    stock: 70,
    currency: "INR",
    rating: 4.7,
    highlight: "Vitamin B Complex",
    features: [
      "Capsule form",
      "Vitamin supplement",
      "Strip of 20 capsules"
    ]
  },
  {
    id: "11",
    name: "Naproxen (Naprosyn 500)",
    brand: "RPG Life Sciences",
    category: "Pain Relief",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRaHJLm_jol23rx6a9Z-4njIsUYy612TfQvr5-9OonP2w&s=10",
    description: "Non-steroidal anti-inflammatory formulation indicated for migraine management and severe joint pain.",
    dosageForm: "Tablet",
    strength: "500 mg",
    manufacturer: "RPG Life Sciences",
    expiryDate: "2027-11-15",
    price: 55,
    stock: 50,
    currency: "INR",
    rating: 4.6,
    highlight: "Migraine & Joint Relief",
    features: [
      "Tablet form",
      "500 mg strength",
      "Strip of 10 tablets"
    ]
  }
];

export default medicinesData;
