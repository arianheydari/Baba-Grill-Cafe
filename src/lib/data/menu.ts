export type MenuTag = 'v' | 'gf' | 'spicy' | 'new' | 'popular';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: string;
  tags?: MenuTag[];
}

export interface MenuCategory {
  id: string;
  name: string;
  persianName: string;
  heroImage?: string;
  featuredItemIds?: string[];
  /** Optional service-window note shown under the category header (e.g. brunch hours). */
  note?: string;
  items: MenuItem[];
}

export const menu: MenuCategory[] = [
  {
    id: 'cold-mezze',
    name: 'Cold Mezze',
    persianName: 'مزه سرد',
    heroImage: '/images/cold-meze.jpg',
    featuredItemIds: ['hummus', 'baba-ghanoush', 'mast-o-moosir', 'sabzi-o-panir'],
    items: [
      {
        id: 'hummus',
        name: 'Hummus',
        description:
          'Pureed chickpeas blended with tahini, garlic, and fresh lemon juice. Add Naan Bread £1.99',
        price: '£4.99',
        tags: ['v'],
      },
      {
        id: 'sabzi-o-panir',
        name: 'Sabzi O Panir',
        description: 'Fresh mixed herbs, feta cheese and walnuts. Add Naan Bread £1.99',
        price: '£6.49',
        tags: ['v'],
      },
      {
        id: 'olivieh',
        name: 'Olivieh',
        description:
          'Traditional Persian potato salad with garden peas, pickled cucumber, carrots, eggs, chicken, and mayo. Add Naan Bread £1.99',
        price: '£6.49',
      },
      {
        id: 'mast-o-moosir',
        name: 'Mast-o-Moosir',
        description: 'Persian wild shallot mixed with thick, strained homemade yoghurt. Add Naan Bread £1.99',
        price: '£4.49',
        tags: ['v'],
      },
      {
        id: 'mast-o-khiar',
        name: 'Mast-o-Khiar',
        description: 'Cucumber and mint mixed with thick, strained homemade yoghurt.',
        price: '£4.49',
        tags: ['v'],
      },
      {
        id: 'marinated-olives',
        name: 'Marinated Olives',
        description: 'Olives marinated with walnuts, garlic, and pomegranate sauce.',
        price: '£5.99',
        tags: ['v'],
      },
      {
        id: 'baba-ghanoush',
        name: 'Baba Ghanoush',
        description:
          'Smoky roasted aubergine blended with tahini, garlic, and yoghurt, mixed with fresh tomatoes, onions, parsley, and a touch of pomegranate molasses.',
        price: '£6.49',
      },
      {
        id: 'mutabel',
        name: 'Mutabel',
        description: 'Aubergines blended with tahini, garlic, and fresh lemon, infused with hand picked spices.',
        price: '£6.99',
      },
      {
        id: 'torshi',
        name: 'Torshi',
        description: 'Homemade mixed pickled vegetables and herbs.',
        price: '£4.49',
        tags: ['v'],
      },
      {
        id: 'gherkins',
        name: 'Gherkins',
        description: 'Traditional Persian pickled baby cucumbers.',
        price: '£3.49',
        tags: ['v'],
      },
    ],
  },
  {
    id: 'hot-mezze',
    name: 'Hot Mezze',
    persianName: 'مزه گرم',
    heroImage: '/images/hot-meze.jpg',
    featuredItemIds: ['starter-platter', 'lamb-chops-starter', 'grilled-halloumi', 'chicken-wings'],
    items: [
      {
        id: 'kashk-e-bademjan-starter',
        name: 'Kashk-e Bademjan',
        description: 'Sautéed aubergine blended with walnuts, garlic, whey, and mint. Add Naan Bread £1.99',
        price: '£5.99',
        tags: ['v'],
      },
      {
        id: 'mirza-ghasemi-starter',
        name: 'Mirza Ghasemi',
        description: 'Smoked aubergine with tomatoes, egg, and garlic. Add Naan Bread £1.99',
        price: '£5.49',
        tags: ['v'],
      },
      {
        id: 'soup-of-the-day',
        name: 'Soup of the Day',
        description: "Chef's daily creation. Please enquire about today's flavour. Served with butter and toast.",
        price: '£5.99',
      },
      {
        id: 'lamb-chops-starter',
        name: 'Lamb Chops',
        description: 'Three pieces of tender marinated lamb chops.',
        price: '£13.99',
      },
      {
        id: 'sujuk',
        name: 'Sujuk',
        description: 'Traditional homemade lamb sausage, beautifully marinated and grilled.',
        price: '£5.49',
      },
      {
        id: 'meat-burak',
        name: 'Meat Burak (3 pcs)',
        description: 'Crispy fried pastry parcels filled with minced lamb, onions, and aromatic spices.',
        price: '£7.99',
      },
      {
        id: 'chicken-burak',
        name: 'Chicken Burak (3 pcs)',
        description: 'Light, crispy pastry filled with minced chicken, onions, and aromatic spices.',
        price: '£7.49',
      },
      {
        id: 'cheese-burak',
        name: 'Cheese Burak (3 pcs)',
        description: 'Crispy pastry parcels filled with cheese, spring onion and fresh herbs.',
        price: '£7.20',
        tags: ['v'],
      },
      {
        id: 'cheesy-kibbeh',
        name: 'Cheesy Kibbeh (2 pcs)',
        description: 'A crispy golden exterior filled with a rich cheese and spring onion filling.',
        price: '£6.75',
        tags: ['v'],
      },
      {
        id: 'potato-kibbeh',
        name: 'Potato Kibbeh (2 pcs)',
        description: 'Deep fried mashed potato parcels stuffed with spiced minced lamb, onions, and aromatic herbs.',
        price: '£6.99',
      },
      {
        id: 'chicken-wings',
        name: 'Chicken Wings',
        description: 'Chicken wings marinated in lemon juice, chilli flakes, and saffron.',
        price: '£6.99',
        tags: ['spicy'],
      },
      {
        id: 'filo-prawns',
        name: 'Filo Prawns',
        description: 'Deep fried filo pastry filled with prawns, served with sweet chilli sauce.',
        price: '£7.49',
      },
      {
        id: 'garlic-bread',
        name: 'Garlic Bread',
        description: 'Freshly baked garlic bread brushed with rich garlic butter and mixed herbs.',
        price: '£3.99',
      },
      {
        id: 'garlic-bread-cheese',
        name: 'Garlic Bread Cheese',
        description: 'Freshly baked garlic bread topped with melted mozzarella, garlic butter and mixed herbs.',
        price: '£4.99',
      },
      {
        id: 'chips',
        name: 'Chips',
        description: 'Crispy golden chips.',
        price: '£4.99',
        tags: ['v'],
      },
      {
        id: 'grilled-halloumi',
        name: 'Grilled Halloumi',
        description: 'Three pieces of grilled halloumi cheese.',
        price: '£5.99',
        tags: ['v'],
      },
      {
        id: 'starter-platter',
        name: 'Starter Platter',
        description:
          'Selection of five starters: Mutabel, Mast-o-Moosir, Kashk-e Bademjan, Hummous and Olivieh. Add Naan Bread £1.99',
        price: '£21.99',
        tags: ['popular'],
      },
    ],
  },
  {
    id: 'kebabs',
    name: 'Kebabs',
    persianName: 'کباب',
    heroImage: '/images/IMG_4881.webp',
    featuredItemIds: ['koobideh', 'joojeh-kebab', 'mixed-grill-one', 'soltani'],
    items: [
      {
        id: 'koobideh',
        name: 'Koobideh',
        description:
          'Two skewers of finely minced lamb kebab, served with grilled tomato and your choice of rice, naan, salad, or chips.',
        price: '£15.99',
        tags: ['popular'],
      },
      {
        id: 'joojeh-kebab',
        name: 'Joojeh Kebab',
        description:
          'Chicken fillet marinated with saffron and lemon juice, served with grilled tomato and your choice of rice, naan, salad, or chips.',
        price: '£15.99',
        tags: ['popular'],
      },
      {
        id: 'momtaz',
        name: 'Momtaz',
        description:
          'One skewer of Koobideh and one skewer of chicken fillet, served with grilled tomato and your choice of rice, naan, salad, or chips.',
        price: '£19.99',
      },
      {
        id: 'lamb-cubes',
        name: 'Lamb Cubes',
        description:
          'Tender marinated lamb cubes basted in butter, with grilled tomato and your choice of rice, naan, salad, or chips.',
        price: '£18.99',
      },
      {
        id: 'lamb-fillet',
        name: 'Lamb Fillet',
        description:
          'Tender marinated lamb fillet, served with grilled tomato and your choice of rice, naan, salad, or chips.',
        price: '£19.99',
      },
      {
        id: 'joojeh-torsh',
        name: 'Joojeh Torsh',
        description:
          'Chicken fillet marinated with walnuts, herbs, and pomegranate paste, served with grilled tomato and your choice of rice, naan, salad, or chips.',
        price: '£16.99',
      },
      {
        id: 'lamb-chops-main',
        name: 'Lamb Chops',
        description:
          'Tender marinated lamb chops, served with grilled tomato and your choice of rice, naan, salad, or chips.',
        price: '£24.99',
      },
      {
        id: 'kebab-torsh',
        name: 'Kebab Torsh',
        description:
          'Marinated lamb fillet mixed with ground walnuts, herbs, and pomegranate paste, served with grilled tomato and your choice of rice, naan, salad, or chips.',
        price: '£21.99',
      },
      {
        id: 'chicken-on-the-bone',
        name: 'Chicken on the Bone',
        description:
          'Spring chicken marinated in lemon juice and saffron, served with grilled tomato and your choice of rice, naan, salad, or chips.',
        price: '£17.49',
      },
      {
        id: 'grilled-seabass',
        name: 'Grilled Seabass',
        description:
          'Boneless filleted grilled seabass marinated in a special sauce, served with saffron rice and grilled tomatoes.',
        price: '£20.99',
      },
      {
        id: 'soltani',
        name: 'Soltani',
        description:
          'Tender marinated lamb fillet paired with koobideh, served with grilled tomato and your choice of rice, naan, salad, or chips.',
        price: '£22.99',
      },
      {
        id: 'mixed-grill-one',
        name: 'Mixed Grill for One',
        description:
          'One koobideh skewer, half a joojeh skewer, half a lamb cube skewer. Served with grilled tomato and your choice of rice, naan, salad, or chips.',
        price: '£20.99',
      },
      {
        id: 'mixed-grill-two',
        name: 'Mixed Grill for Two',
        description:
          'Full lamb cube skewer, full joojeh skewer, two koobideh skewers. Served with grilled tomato and a choice of two rice portions, naan, salad, or chips.',
        price: '£39.99',
        tags: ['popular'],
      },
      {
        id: 'baba-special',
        name: 'Baba Special',
        description:
          'One marinated lamb cube skewer, one chicken skewer, one koobideh skewer. Served with grilled tomato and your choice of rice, naan, salad, or chips.',
        price: '£30.99',
      },
      {
        id: 'spicy-joojeh-kebab',
        name: 'Spicy Joojeh Kebab',
        description:
          'Spicy chicken fillet marinated with saffron, lemon juice, and chilli flakes, served with grilled tomato and your choice of rice, naan, salad, or chips.',
        price: '£14.99',
        tags: ['spicy'],
      },
      {
        id: 'baal-kebab',
        name: 'Baal Kebab',
        description:
          'Two chicken wing skewers, marinated in lemon juice, chilli flakes, and saffron, served with grilled tomato and your choice of rice, naan, salad, or chips.',
        price: '£17.49',
        tags: ['spicy'],
      },
      {
        id: 'grilled-salmon',
        name: 'Grilled Salmon',
        description:
          'Salmon fillet marinated in garlic, olive oil, lime, and saffron, served with your choice of rice, naan, or salad.',
        price: '£20.99',
      },
    ],
  },
  {
    id: 'stews',
    name: 'Stews',
    persianName: 'خورش',
    heroImage: '/images/IMG_4883.webp',
    featuredItemIds: ['ghormeh-sabzi', 'fesenjan', 'mahiche', 'zereshk-polo-ba-morgh'],
    items: [
      {
        id: 'gheymeh',
        name: 'Gheymeh',
        description:
          'Chunks of boneless lamb leg with split peas, fried aubergine, and dried lime, slow cooked in a saffron and tomato sauce, served with saffron rice.',
        price: '£16.49',
      },
      {
        id: 'fesenjan',
        name: 'Fesenjan',
        description:
          'A rich Persian stew made with ground walnuts, chicken, and pomegranate sauce, served with saffron rice.',
        price: '£17.99',
      },
      {
        id: 'ghormeh-sabzi',
        name: 'Ghormeh Sabzi',
        description:
          'Aromatic mixed herbs slow cooked with lamb, red kidney beans, and dried limes, served with saffron rice.',
        price: '£16.49',
        tags: ['popular'],
      },
      {
        id: 'okra-stew',
        name: 'Okra Stew',
        description:
          'Okra cooked in a rich tomato and saffron sauce, with diced lamb, served with saffron rice.',
        price: '£15.99',
      },
      {
        id: 'mahiche',
        name: 'Mahiche',
        description:
          'Slow cooked lamb shank served with white saffron rice. Add: Zereshk Polo (Barberry Rice) £1.99 · Baghali Polo (Broad Beans and Dill Rice) £2.99',
        price: '£19.99',
      },
      {
        id: 'zereshk-polo-ba-morgh',
        name: 'Zereshk Polo Ba Morgh',
        description:
          'Steamed rice mixed with ruby-red barberries and slivered pistachios, served with chicken thigh.',
        price: '£15.99',
      },
      {
        id: 'abgoosht',
        name: 'Abgoosht',
        description:
          'Traditional Persian stew made with slow cooked lamb chunks, mixed peas, grains, potatoes, and tomatoes, served with fresh naan bread.',
        price: '£17.49',
      },
    ],
  },
  {
    id: 'veggie',
    name: 'Veggie',
    persianName: 'سبزیجات',
    heroImage:
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&q=80',
    featuredItemIds: [
      'mirza-ghasemi-veggie',
      'kashk-e-bademjan-veggie',
      'fesenjan-veggie',
      'gheymeh-veggie',
    ],
    items: [
      {
        id: 'kashk-e-bademjan-veggie',
        name: 'Kashk-e Bademjan',
        description: 'Sautéed aubergine blended with walnuts, garlic, whey, and mint.',
        price: '£11.99',
        tags: ['v'],
      },
      {
        id: 'mirza-ghasemi-veggie',
        name: 'Mirza Ghasemi',
        description: 'Smoked aubergines with tomatoes, egg, and garlic.',
        price: '£11.95',
        tags: ['v'],
      },
      {
        id: 'gheymeh-veggie',
        name: 'Gheymeh',
        description:
          'Split peas, fried aubergine, and dried lime slow cooked in a saffron tomato sauce, served with saffron rice.',
        price: '£12.99',
        tags: ['v'],
      },
      {
        id: 'fesenjan-veggie',
        name: 'Fesenjan',
        description:
          'Ground walnuts cooked in a rich pomegranate sauce, served with saffron rice and freshly fried aubergine.',
        price: '£15.49',
        tags: ['v'],
      },
      {
        id: 'ghormeh-sabzi-veggie',
        name: 'Ghormeh Sabzi',
        description:
          'Aromatic mixed herbs cooked with red kidney beans and dried limes, served with saffron rice and freshly fried aubergine.',
        price: '£13.49',
        tags: ['v'],
      },
      {
        id: 'okra-stew-veggie',
        name: 'Okra Stew',
        description: 'Okra cooked in a rich tomato and saffron sauce, served with saffron rice.',
        price: '£13.49',
        tags: ['v'],
      },
    ],
  },
  {
    id: 'salads',
    name: 'Salads',
    persianName: 'سالاد',
    heroImage:
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&q=80',
    featuredItemIds: ['salad-e-shirazi', 'greek-salad', 'caesar-salad', 'mix-salad'],
    items: [
      {
        id: 'caesar-salad',
        name: 'Roman Heritage Caesar Salad',
        description:
          'Air flown romaine lettuce with herbs and chicken strips and croutons, all tossed in a rich Caesar dressing and finished with freshly grated Parmesan.',
        price: '£12.99',
      },
      {
        id: 'greek-salad',
        name: 'Greek Salad',
        description:
          'Crisp baby gem lettuce, olives, feta cheese, cherry tomatoes, red onion, cucumber, and mixed peppers, finished with a bright lemon and oregano dressing. Add: Chicken Strips £3 · Grilled Halloumi £3',
        price: '£9.99',
        tags: ['v'],
      },
      {
        id: 'salad-e-shirazi',
        name: 'Salad-e Shirazi',
        description: 'Finely chopped cucumber, tomato, and onion, dressed with fresh lemon juice and a touch of mint.',
        price: '£5.49',
        tags: ['v'],
      },
      {
        id: 'mix-salad',
        name: 'Mixed Salad',
        description: 'Tomato, cucumber, onion, mix leaves, and house dressing.',
        price: '£6.49',
        tags: ['v'],
      },
    ],
  },
  {
    id: 'brunch',
    name: 'Brunch',
    persianName: 'برانچ',
    // Reuses the old All Day Breakfast hero — the previous brunch image 404s on Unsplash.
    heroImage:
      'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=800&q=80',
    featuredItemIds: [
      'baba-breakfast',
      'persian-platter',
      'koobideh-kebab-wrap',
      'chops-and-eggs-royal',
    ],
    note: 'Served 11am – 3pm',
    items: [
      {
        id: 'soup-of-the-day-brunch',
        name: 'Soup of the Day',
        description: "Chef's daily creation. Please enquire about today's flavour. Served with butter and toast.",
        price: '£5.99',
      },
      {
        id: 'caesar-salad-brunch',
        name: 'Roman Heritage Caesar Salad',
        description:
          'Air flown romaine lettuce with herbs and chicken strips and croutons, all tossed in a rich Caesar dressing and finished with freshly grated Parmesan.',
        price: '£12.99',
      },
      {
        id: 'baba-breakfast',
        name: 'Baba Breakfast for One',
        description:
          'A generous Turkish-Mediterranean breakfast platter with 2 fried eggs, grilled halloumi cheese, Turkish sujuk, feta cheese, fresh avocado, cucumber, tomatoes, mixed olives, clotted cream, honey, and butter, served with simit bread.',
        price: '£15.99',
      },
      {
        id: 'persian-platter',
        name: 'Persian Platter for One',
        description:
          'A generous Persian-Mediterranean breakfast platter with 2 fried eggs, feta cheese, fresh avocado, cucumber, tomatoes, mixed olives, clotted cream, honey, butter, jam, and walnuts, served with fresh taftoon bread.',
        price: '£15.99',
      },
      {
        id: 'persian-omelette',
        name: 'Persian Omelette',
        description:
          'Traditional Persian-style shakshuka, prepared with slow cooked plum tomatoes, onions, and free range eggs, delicately seasoned with aromatic spices and served with fresh taftoon bread.',
        price: '£10.95',
      },
      {
        id: 'mirza-ghasemi-breakfast',
        name: 'Mirza Ghasemi',
        description: 'Smoked aubergine, tomatoes, egg, and garlic, served with fresh taftoon bread.',
        price: '£9.49',
      },
      {
        id: 'panir-bereshteh',
        name: 'Panir Bereshteh',
        description:
          'Traditional Persian-style eggs cooked with creamy white cheese and fragrant fresh dill, served with fresh taftoon bread.',
        price: '£9.99',
        tags: ['v'],
      },
      {
        id: 'nargesi',
        name: 'Nargesi',
        description:
          'Fresh spinach and caramelised onion with free range eggs, cooked in the traditional Persian style and served with fresh taftoon bread.',
        price: '£9.99',
        tags: ['v'],
      },
      {
        id: 'club-sandwich',
        name: 'Club Sandwich',
        description:
          'A classic club sandwich with breaded chicken breast, turkey rasher, egg mayonnaise, lettuce, and tomato, layered between your choice of white or brown bread. Served with chips.',
        price: '£10.99',
      },
      {
        id: 'gourmet-burger',
        name: 'Beef Burger',
        description:
          'A succulent, flame grilled premium gourmet beef patty served in a soft toasted bun with crisp lettuce, tomato, sliced red onion, crunchy pickles, and our signature house burger sauce. Served with chips.',
        price: '£9.99',
      },
      {
        id: 'chicken-burger',
        name: 'Chicken Burger',
        description:
          'A tender, breaded chicken fillet served in a soft toasted bun with crisp lettuce, fresh tomato, sliced red onion, crunchy pickles, and creamy mayonnaise. Served with chips.',
        price: '£9.99',
      },
      {
        id: 'chops-and-eggs-royal',
        name: 'Chops and Eggs Royal',
        description: '3 lamb chops paired with fried eggs, chips, and grilled tomatoes.',
        price: '£19.99',
      },
      {
        id: 'chicken-kebab-wrap',
        name: 'Crispy Chicken Wrap',
        description:
          'Packed with breaded chicken, garlic mayo, lettuce, red onion, tomato, and fresh basil. Served with chips and tzatziki sauce.',
        price: '£11.99',
      },
      {
        id: 'koobideh-kebab-wrap',
        name: 'Kebab Wrap',
        description:
          'Packed with seasoned minced lamb koobideh, garlic mayo, lettuce, red onion, tomato, and fresh basil. Served with chips and tzatziki sauce.',
        price: '£12.99',
      },
      {
        id: 'pancakes',
        name: 'Homemade American Pancakes',
        description:
          'Choose from: Maple Syrup £10.99 · Nutella £11.99 · Fresh Mixed Berries, Raspberry Coulis & Chantilly Cream £12.99. Extra toppings: Nutella £1.99 · Mixed Berries £2.99 · Chantilly Cream £1.99',
        price: '£10.99',
        tags: ['v'],
      },
    ],
  },
  {
    id: 'kids-extras',
    name: 'Kids & Extras',
    persianName: 'کودکان و افزودنی',
    heroImage:
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80',
    featuredItemIds: ['chicken-strips-kids', 'naan-bread', 'crispy-rice', 'basmati-rice'],
    items: [
      {
        id: 'chicken-strips-kids',
        name: 'Chicken Strips with Chips',
        description: "Kids' favourite — crispy chicken strips served with chips.",
        price: '£5.99',
      },
      {
        id: 'naan-bread',
        name: 'Naan Bread',
        description: 'Freshly baked traditional naan bread.',
        price: '£1.99',
        tags: ['v'],
      },
      {
        id: 'extra-koobideh-skewer',
        name: 'Extra Koobideh Skewer',
        description: 'An additional skewer of minced lamb koobideh.',
        price: '£5.49',
      },
      {
        id: 'extra-grilled-tomato-skewer',
        name: 'Extra Grilled Tomato Skewer',
        description: 'A skewer of charcoal-grilled tomatoes.',
        price: '£4.49',
        tags: ['v'],
      },
      {
        id: 'sabzi-extra',
        name: 'Sabzi',
        description: 'A plate of fresh herbs.',
        price: '£4.49',
        tags: ['v'],
      },
      {
        id: 'basmati-rice',
        name: 'Basmati Rice',
        description: 'Steamed basmati rice.',
        price: '£4.99',
        tags: ['v'],
      },
      {
        id: 'broad-beans-rice',
        name: 'Broad Beans Rice',
        description: 'Baghali polo — dill and broad bean rice.',
        price: '£5.99',
        tags: ['v'],
      },
      {
        id: 'barberry-rice',
        name: 'Barberry Rice',
        description: 'Zereshk polo — barberry and saffron rice.',
        price: '£5.99',
        tags: ['v'],
      },
      {
        id: 'greek-yoghurt',
        name: 'Greek Yoghurt',
        description: 'A side of thick Greek yoghurt.',
        price: '£4.49',
        tags: ['v'],
      },
      {
        id: 'extra-boneless-chicken',
        name: 'Extra Boneless Chicken',
        description: 'An additional portion of grilled boneless chicken.',
        price: '£8.99',
      },
      {
        id: 'crispy-rice',
        name: 'Crispy Rice',
        description: 'Tahdig — the golden, crispy bottom layer of saffron rice.',
        price: '£6.49',
        tags: ['v'],
      },
      {
        id: 'grilled-onion',
        name: 'Grilled Onion',
        description: 'Charcoal-grilled onion.',
        price: '£3.49',
        tags: ['v'],
      },
      {
        id: 'grilled-chilli',
        name: 'Grilled Chilli (Hot)',
        description: 'Charcoal-grilled hot chilli pepper.',
        price: '£3.49',
        tags: ['v', 'spicy'],
      },
      {
        id: 'fried-egg-extra',
        name: 'Fried Egg',
        description: 'A side of fried egg.',
        price: '£1.99',
        tags: ['v'],
      },
      {
        id: 'lamb-ghormeh-gheymeh-extra',
        name: 'Lamb Ghormeh Sabzi / Gheymeh',
        description: 'A side portion of either stew.',
        price: '£10.49',
      },
      {
        id: 'veg-ghormeh-gheymeh-extra',
        name: 'Veg Ghormeh Sabzi / Gheymeh',
        description: 'A side portion of either vegetarian stew.',
        price: '£8.49',
        tags: ['v'],
      },
    ],
  },
  {
    id: 'drinks',
    name: 'Drinks',
    persianName: 'نوشیدنی',
    heroImage:
      'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=800&q=80',
    featuredItemIds: ['pistachio-latte', 'saffron-tea', 'mocktail-saffronini', 'doogh'],
    items: [
      {
        id: 'espresso',
        name: 'Espresso',
        description: 'Single or double.',
        price: '£2.99',
      },
      {
        id: 'americano',
        name: 'Americano',
        description: 'Iced or hot.',
        price: '£3.49',
      },
      {
        id: 'latte',
        name: 'Latte',
        description: 'Iced or hot.',
        price: '£3.49',
      },
      {
        id: 'cappuccino',
        name: 'Cappuccino',
        description: 'Classic Italian cappuccino.',
        price: '£3.99',
      },
      {
        id: 'flat-white',
        name: 'Flat White',
        description: 'Smooth and balanced espresso with milk.',
        price: '£3.49',
      },
      {
        id: 'mocha',
        name: 'Mocha / White Mocha',
        description: 'Iced or hot, served with cream.',
        price: '£4.49',
      },
      {
        id: 'hot-chocolate',
        name: 'Hot Chocolate / White Chocolate',
        description: 'Served with cream.',
        price: '£4.49',
      },
      {
        id: 'pistachio-latte',
        name: 'Pistachio Latte',
        description: 'Iced or hot.',
        price: '£4.99',
      },
      {
        id: 'pour-over',
        name: 'Pour Over (V60)',
        description: 'Iced or hot.',
        price: '£6.49',
      },
      {
        id: 'chai-latte',
        name: 'Chai Latte',
        description: 'Spiced chai with steamed milk.',
        price: '£4.49',
      },
      {
        id: 'saffron-tea',
        name: 'Saffron Tea (pot)',
        description: 'A pot of fragrant saffron tea.',
        price: '£6.99',
      },
      {
        id: 'breakfast-tea',
        name: 'Breakfast / Mint / Green / Floral Tea',
        description: 'A selection of traditional teas.',
        price: '£2.99',
      },
      {
        id: 'frappe',
        name: 'Frappe Latte / Mocha',
        description: 'Iced and blended with syrup.',
        price: '£4.99',
      },
      {
        id: 'milkshake',
        name: 'Ice Cream Milkshake',
        description: 'Chocolate, vanilla or strawberry.',
        price: '£4.99',
      },
      {
        id: 'matcha-latte',
        name: 'Matcha Latte',
        description: 'Flavoured matcha latte, hot or iced.',
        price: '£5.49',
      },
      {
        id: 'iced-matcha',
        name: 'Iced Flavoured Matcha',
        description: 'Strawberry, blueberry, raspberry, white chocolate, mango coconut or saffron.',
        price: '£5.99',
      },
      {
        id: 'smoothie-strawberry-split',
        name: 'Strawberry Split Smoothie',
        description: 'Strawberry, banana.',
        price: '£6.00',
        tags: ['v'],
      },
      {
        id: 'smoothie-exotic-island',
        name: 'Exotic Island Smoothie',
        description: 'Mango, pineapple, papaya.',
        price: '£6.00',
        tags: ['v'],
      },
      {
        id: 'smoothie-berrylicious',
        name: 'Berrylicious Smoothie',
        description: 'Strawberry, blueberry, blackberry, raspberry.',
        price: '£6.00',
        tags: ['v'],
      },
      {
        id: 'smoothie-go-go-green',
        name: 'Go Go Green Smoothie',
        description: 'Apple, mango, spinach, kale.',
        price: '£6.00',
        tags: ['v'],
      },
      {
        id: 'smoothie-blue-lagoon',
        name: 'Blue Lagoon Smoothie',
        description: 'Banana, mango, pineapple, peach, coconut, blue spirulina.',
        price: '£6.00',
        tags: ['v'],
      },
      {
        id: 'fresh-orange-juice',
        name: 'Freshly Squeezed Orange Juice',
        description: 'Pressed to order.',
        price: '£4.50',
        tags: ['v'],
      },
      {
        id: 'apple-carrot-juice',
        name: 'Apple Juice / Carrot Juice',
        description: 'Freshly pressed.',
        price: '£4.50',
        tags: ['v'],
      },
      {
        id: 'juice-power',
        name: 'Power Juice',
        description: 'Apple, spinach, fresh ginger.',
        price: '£6.50',
        tags: ['v'],
      },
      {
        id: 'juice-kickstart',
        name: 'Kickstart Juice',
        description: 'Carrot, apple, mint, lemon.',
        price: '£6.50',
        tags: ['v'],
      },
      {
        id: 'juice-high-five',
        name: 'High Five Juice',
        description: 'Carrot, pineapple, lemon, apple, orange.',
        price: '£6.50',
        tags: ['v'],
      },
      {
        id: 'juice-positive',
        name: 'Positive Juice',
        description: 'Pineapple, lime, spinach, cucumber, apple.',
        price: '£6.50',
        tags: ['v'],
      },
      {
        id: 'mocktail-mojito',
        name: 'Lime & Mint Mojito',
        description: 'Fresh lime, mint, 7up. (Mocktail)',
        price: '£5.49',
        tags: ['v'],
      },
      {
        id: 'mocktail-strawberry-mojito',
        name: 'Strawberry Mojito',
        description: 'Fresh strawberry, mint, 7up. (Mocktail)',
        price: '£5.49',
        tags: ['v'],
      },
      {
        id: 'mocktail-saffronini',
        name: 'Saffronini',
        description: 'Cranberry juice, lime, saffron, passionfruit. (Mocktail)',
        price: '£7.50',
        tags: ['v'],
      },
      {
        id: 'mocktail-golden-sunrise',
        name: 'Golden Sunrise',
        description: 'Pineapple juice, orange juice, lime, strawberry. (Mocktail)',
        price: '£7.50',
        tags: ['v'],
      },
      {
        id: 'mocktail-passionfruit-foamer',
        name: 'Passionfruit Foamer',
        description: 'Pineapple juice, lime, passionfruit. (Mocktail)',
        price: '£7.50',
        tags: ['v'],
      },
      {
        id: 'mocktail-summer-green-mist',
        name: 'Summer Green Mist',
        description: 'Apple juice, lime, cucumber, elderflower. (Mocktail)',
        price: '£7.50',
        tags: ['v'],
      },
      {
        id: 'soft-drinks',
        name: 'Soft Drinks',
        description: 'Coke, Diet Coke, Fanta, 7up, Istak, Appletiser, ZamZam, San Pellegrino Limonata — 330ml/200ml.',
        price: '£3.49',
        tags: ['v'],
      },
      {
        id: 'water',
        name: 'Natural / Sparkling Water',
        description: '330ml or 750ml.',
        price: '£3.49',
        tags: ['v'],
      },
      {
        id: 'doogh',
        name: 'Doogh',
        description: 'Traditional Persian yoghurt drink.',
        price: '£3.99',
        tags: ['v'],
      },
    ],
  },
  {
    id: 'desserts',
    name: 'Desserts',
    persianName: 'دسر',
    heroImage: '/images/IMG_4885.webp',
    featuredItemIds: ['baklawa', 'persian-saffron-ice-cream', 'tiramisu', 'faloodeh'],
    items: [
      {
        id: 'oreo-cheesecake',
        name: 'Gluten-Free Oreo Cheesecake',
        description: 'Rich and creamy, made gluten free.',
        price: '£4.99',
        tags: ['gf'],
      },
      {
        id: 'biscoff-cheesecake',
        name: 'Vegan Biscoff Cheesecake',
        description: 'A plant-based take on the classic Biscoff cheesecake.',
        price: '£4.99',
        tags: ['v'],
      },
      {
        id: 'tiramisu',
        name: 'Tiramisù Monoporzione',
        description: 'Individual portion of classic Italian tiramisù.',
        price: '£4.99',
      },
      {
        id: 'crostata',
        name: 'Crostata della Nonna con Pinoli',
        description: 'Traditional Italian custard tart with pine nuts.',
        price: '£4.99',
      },
      {
        id: 'baklawa',
        name: 'Baklawa',
        description: 'Layers of crisp pastry, nuts and honey syrup.',
        price: '£4.49',
      },
      {
        id: 'persian-saffron-ice-cream',
        name: 'Persian Saffron Ice Cream',
        description: 'Bastani — traditional saffron and rose water ice cream.',
        price: '£5.49',
        tags: ['gf'],
      },
      {
        id: 'faloodeh',
        name: 'Faloodeh',
        description: 'Traditional Persian frozen rose water vermicelli dessert.',
        price: '£4.49',
        tags: ['gf'],
      },
      {
        id: 'vanilla-ice-cream',
        name: 'Vanilla Ice Cream',
        description: 'Classic vanilla.',
        price: '£4.49',
        tags: ['gf'],
      },
      {
        id: 'chocolate-ice-cream',
        name: 'Chocolate Ice Cream',
        description: 'Rich chocolate.',
        price: '£4.49',
        tags: ['gf'],
      },
      {
        id: 'strawberry-ice-cream',
        name: 'Strawberry Ice Cream',
        description: 'Classic strawberry.',
        price: '£4.49',
        tags: ['gf'],
      },
    ],
  },
  {
    id: 'bar',
    name: 'Bar',
    persianName: 'بار',
    // Previous URL (photo-1514362545857) 404s on Unsplash.
    heroImage:
      'https://images.unsplash.com/photo-1517620430776-0ec904756579?w=800&q=80',
    featuredItemIds: ['espresso-martini', 'aperol-spritz', 'old-fashioned', 'draught-beer'],
    items: [
      {
        id: 'french-martini',
        name: 'French Martini',
        description: 'Absolut Vanilla, Chambord, pineapple juice.',
        price: '£12.50',
      },
      {
        id: 'espresso-martini',
        name: 'Espresso Martini',
        description: 'Absolut Vanilla, Kahlua, espresso.',
        price: '£12.50',
      },
      {
        id: 'old-fashioned',
        name: 'Old Fashioned',
        description: "Woodford Reserve, angostura bitters, sugar.",
        price: '£14.00',
      },
      {
        id: 'mojito',
        name: 'Mojito',
        description: 'Bacardi, lime, mint, sugar, 7up.',
        price: '£11.50',
      },
      {
        id: 'tommys-margarita',
        name: "Tommy's Margarita",
        description: 'Patron Silver, lime, agave.',
        price: '£13.00',
      },
      {
        id: 'aperol-spritz',
        name: 'Aperol Spritz',
        description: 'Aperol, prosecco, soda.',
        price: '£11.50',
      },
      {
        id: 'negroni',
        name: 'Negroni',
        description: 'Tanqueray, Campari, Martini Rosso.',
        price: '£11.50',
      },
      {
        id: 'hugo-spritz',
        name: 'Hugo Spritz',
        description: 'St Germain, prosecco, soda.',
        price: '£12.50',
      },
      {
        id: 'draught-beer',
        name: 'Draught Beer',
        description: 'Hells Lager, Modelo Especial, Mahou, Beck\'s, Camden Pale Ale, Kopparberg Crisp Apple. Half / Pint',
        price: '£3 / £6',
      },
      {
        id: 'bottled-beer',
        name: 'Bottled Beer',
        description: "Peroni, Moretti — 330ml £5 · Cyrus Premium Lager — 330ml £5.50",
        price: 'From £5',
      },
      {
        id: 'whiskey',
        name: 'Whiskey (25ml)',
        description: 'Jack Daniels Tennessee £5 · Woodford Reserve Bourbon £7 · Hibiki Harmony £10',
        price: 'From £5',
      },
      {
        id: 'liqueur',
        name: 'Liqueur (25ml)',
        description: 'Aperol, Campari, Disaronno Amaretto, St Germain, Cointreau, Kahlua, Frangelico, Amaro Montenegro, Passoa, Chambord, Jagermeister — £5 each.',
        price: '£5',
      },
      {
        id: 'sparkling-wine',
        name: 'Sparkling Wine',
        description: 'Prosecco 125ml £6 / btl £30 · Prosecco Rosé 125ml £7 / btl £35 · Moët Imperial Brut btl £55 · Moët Rosé Champagne btl £70',
        price: 'From £6',
      },
      {
        id: 'white-wine',
        name: 'White Wine',
        description: 'Pinot Grigio & Sauvignon 125ml £6 / 175ml £8 / 250ml £10 / btl £30 · Verdicchio btl £40 · Chardonnay btl £40',
        price: 'From £6',
      },
      {
        id: 'red-wine',
        name: 'Red Wine',
        description: 'Montepulciano & Primitivo 125ml £6 / 175ml £8 / 250ml £10 / btl £30 · Syrah btl £40 · Chianti btl £50',
        price: 'From £6',
      },
      {
        id: 'rose-wine',
        name: 'Rosé Wine',
        description: 'Pinot Blush 125ml £6 / 175ml £8 / 250ml £10 / btl £30 · Whispering Angel 125ml £10 / 175ml £15 / 250ml £20 / btl £60',
        price: 'From £6',
      },
      {
        id: 'vodka',
        name: 'Vodka (25ml)',
        description: 'Absolut £5 · Absolut Vanilla £5.50 · Cyrus Persian Vodka £6 · Grey Goose £7',
        price: 'From £5',
      },
      {
        id: 'gin',
        name: 'Gin (25ml)',
        description: 'Tanqueray £5 · Malfy Rosa Pink £6 · Hendricks £6',
        price: 'From £5',
      },
      {
        id: 'tequila',
        name: 'Tequila (25ml)',
        description: 'Patron Silver £6 · Patron Reposado £6.50 · Patron XO £7.50',
        price: 'From £6',
      },
      {
        id: 'rum',
        name: 'Rum (25ml)',
        description: 'Bacardi Carta Blanca £5 · Bacardi Spiced £5 · Havana Club 7 £6',
        price: 'From £5',
      },
      {
        id: 'cognac',
        name: 'Cognac (25ml)',
        description: 'Hennessy VS.',
        price: '£5.00',
      },
    ],
  },
];
