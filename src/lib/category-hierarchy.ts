export type CategoryNode = { id: string; name: string; parentId: string };

// Official user-supplied hierarchy, including branches with no descendants.
const hierarchyText = `1 Women's Clothing
1.1 Bottoms
1.2 Dresses
1.3 Indian Suits
1.4 Pakistani Suits
1.4.1 Adan's Libas
1.4.2 Arham Textile
1.4.3 Binaas
1.4.4 Charizma
1.4.5 Guljee
1.4.6 Maalhar Textile
1.4.7 Nur
1.4.8 Supreme
1.4.9 Zebaish
1.5 Long Dresses
1.6 Long Sleeve Dresses
1.7 Party Dresses
1.8 Wedding Dresses
1.8.1 Wedding Party Dress
1.8.2 Wedding Dress
1.8.3 Wedding Accessories
1.8.4 Plus Size Wedding Dress
1.8.5 Bespoke Wedding Dress
1.9 Special Occasion Dresses
1.9.1 Formal Occasion Dresses
1.9.2 Bespoke Occasion Dresses
1.9.3 Homecoming Dresses
1.10 Curve & Plus Size
1.10.1 Plus Size Swimwears
1.10.2 Plus Size Outerwears
1.10.3 Plus Size Down Coats
1.10.4 Plus Size Matching Sets
1.10.5 Plus Size Tops
1.10.6 Plus Size Dresses
1.11 Outerwears
1.11.1 Down Coats
1.11.2 Wool & Blends Coats
1.11.3 Parkas
1.11.4 Long Down Coats
1.11.5 Short Down Coats
1.11.6 Cardigans
1.12 Matching Sets
1.12.1 Pant Sets
1.12.2 Short Sets
1.12.3 Dress Sets
1.12.4 Sweater Matching Sets
1.13 Tops
1.13.1 Shirts & Blouses
1.13.2 Knitwears
1.13.3 Pullovers
1.13.3.1 O-Neck Pullovers
1.13.4 Long Sleeve Tees
1.13.5 Turtlenecks
2 Men's Clothing
2.1 Tops & T-Shirts
2.1.1 T-Shirts
2.1.2 Polo Shirts
2.1.3 Tank Tops
2.1.4 Compression Shirts
2.1.5 Henley Shirts
2.1.6 Long Sleeve T-Shirts
2.1.7 Graphic T-Shirts
2.1.8 Oversized T-Shirts
2.1.9 Sports T-Shirts
2.2 Shirts
2.2.1 Casual Shirts
2.2.2 Dress Shirts
2.2.3 Denim Shirts
2.2.4 Linen Shirts
2.2.5 Plaid Shirts
2.2.6 Oxford Shirts
2.2.7 Flannel Shirts
2.2.8 Hawaiian Shirts
2.3 Hoodies
2.3.1 Hoodies
2.3.2 Zip Hoodies
2.3.3 Pullover Hoodies
2.3.4 Fleece Hoodies
2.3.5 Oversized Hoodies
2.4 Suits & Blazers
2.4.1 Business Suits
2.4.2 Wedding Suits
2.4.3 Blazers
2.4.4 Suit Jackets
2.4.5 Suit Vests
2.5 Men's Sets
2.6 Coats
2.7 Down Jackets
2.8 Pants
2.8.1 Casual Pants
2.8.2 Cargo Pants
2.8.3 Chinos
2.8.4 Joggers
2.8.5 Sweatpants
2.8.6 Formal Pants
2.9 Jeans
2.9.1 Skinny Jeans
2.9.2 Slim Fit Jeans
2.9.3 Straight Fit Jeans
2.9.4 Wide Leg Jeans
2.9.5 Ripped Jeans
2.10 Jackets
2.10.1 Bomber Jackets
2.10.2 Denim Jackets
2.10.3 Leather Jackets
2.10.4 Windbreakers
2.10.5 Varsity Jackets
2.10.6 Military Jackets
2.10.7 Softshell Jackets
2.11 Shorts
2.11.1 Cargo Shorts
2.11.2 Denim Shorts
2.11.3 Sports Shorts
2.11.4 Beach Shorts
2.12 Sweaters
2.12.1 Pullovers
2.12.2 Cardigans
2.12.3 Turtleneck Sweaters
2.12.4 Knitted Sweaters
2.12.5 V-Neck Sweaters
2.12.6 Crew Neck Sweaters
3 Beauty & Makeup
4 Personal Care
4.1 Women's Care
4.1.1 Women's Soaps
4.1.2 Hair Care
4.1.3 Women's Shampoos & Conditioners
4.1.4 Feminine Care
4.1.5 Female Moisturizer
4.1.6 Face Wash & Scrub
4.1.7 Female Deo
4.1.8 Women's Perfume
4.1.9 Women's Shower Gel
4.1.10 Masks & Cleansers
4.1.11 Serum, Oil & Toners
4.2 Men's Care
4.2.1 Men's Soaps
4.2.2 Men's Perfume
4.2.3 Men's Shampoos & Conditioners
4.2.4 Shaving Needs
4.2.5 Beard Grooming
4.2.6 Men's Deodorants
4.2.7 Razors & Blades
4.2.8 Men's Hair Care
4.2.9 Cream & Lotion
4.2.10 Men's Facewash
4.2.11 Men's Shower Gels
4.3 Handwash
4.3.1 Liquid Handwash
4.3.2 Hand Sanitizer
4.4 Tissue & Wipes
4.5 Oral Care
4.5.1 Toothpastes
4.5.2 Toothbrushes
4.5.3 Mouthwash & Others
4.6 Skin Care
4.6.1 Soaps
4.6.2 Lotions
4.6.3 Petroleum Jelly
4.6.4 Creams
4.6.5 Face Wash & Mask
4.6.6 Body & Hair Oil
4.6.7 Lipsticks & Lip Balm
4.7 Talcum Powder
4.8 Hair Color
5 Fashion & Lifestyle
6 Health & Wellness
6.1 Keto Food
6.2 Antiseptics
6.3 Handwash & Handrub
6.4 Herbal & Digestive Aids
6.5 Food Supplements
6.6 Face Masks & Safety
6.7 Family Planning
6.8 Mouthwashes, Inhaler & Balm
6.9 Adult Diapers
6.10 Medical Devices
7 Baby Care
7.1 Diapers
7.1.1 Medium (5-13kg) Diapers
7.1.2 Large (10-16kg) Diapers
7.1.3 Extra Large (15+kg) Diapers
7.1.4 Small (3-7kg) Diapers
7.1.5 Newborn (2-5kg) Diapers
7.2 Baby Food
7.2.1 Milk, Juice & Drinks
7.2.2 Baby & Toddler Food
7.2.3 Formula
7.3 Baby Skincare
7.4 Wipes
7.5 Baby Oral Care
7.6 Newborn Essentials
7.7 Baby Accessories
7.8 Feeders
8 Home & Kitchen
8.1 Kitchen Accessories
8.2 Kitchen Appliances
8.3 Lights & Electrical
8.3.1 Lights
8.3.2 Mosquito Swatter
8.3.3 Electric & Multiplug
8.3.4 Electronics
8.4 Tools & Hardware
8.5 Basket & Bucket
8.6 Box & Container
8.7 Gardening
8.8 Rack & Organizer
9 Cleaning Supplies
9.1 Dishwashing Supplies
9.2 Laundry
9.3 Toilet Cleaners
9.4 Napkins & Paper Products
9.5 Pest Control
9.6 Floor & Glass Cleaners
9.7 Cleaning Accessories
9.8 Air Fresheners
9.9 Disposables & Trash Bags
9.10 Shoe Care
9.11 Trash Bin & Basket
10 Stationery & Office
10.1 Office Electronics
10.1.1 Batteries
10.1.2 Calculators
10.2 Organizers
10.2.1 Tapes, Glues & Adhesive
10.2.2 Stapler & Punch
10.2.3 Organizing Accessories
10.2.4 Cutting
10.2.5 Files & Folders
10.2.6 Measuring Tools
10.2.7 Desk Organizers
10.3 Writing & Printing
10.3.1 Pens
10.3.2 Highlighters & Markers
10.3.3 Toner & Ink
10.3.4 Pencils
10.3.5 Erasers & Correction Fluid
10.4 Paper Supplies
10.4.1 Printing Paper
10.4.2 Diaries & Notebooks
10.5 School Supplies
10.6 Arts & Crafts
10.6.1 Color Pencils
11 Pet Care
11.1 Cat Food
11.2 Cat Litters
11.3 Kitten Food
11.4 Dog Food
11.5 Grooming & Cleaning
11.6 Bird & Other Pet Food
12 Toys & Sports
13 Vehicle Essentials`;

export const categoryHierarchy: CategoryNode[] = hierarchyText.split("\n").map((line) => {
  const space = line.indexOf(" ");
  const id = line.slice(0, space);
  return {
    id,
    name: line.slice(space + 1),
    parentId: id.includes(".") ? id.slice(0, id.lastIndexOf(".")) : "",
  };
});

export const categories = categoryHierarchy
  .filter((node) => node.parentId === "")
  .map((node) => node.name);
