--liquibase formatted sql

--changeset marketplace:003-categories
--comment Only for a new, empty catalog.
INSERT INTO categories (name, image)
SELECT name, image FROM (VALUES
  (1, 'Tomatoes', '/cherry_tomatoes.png'),
  (2, 'Potatoes', '/sweet_potatoes.png'),
  (3, 'Onions', '/red_onions.png'),
  (4, 'Brinjal', '/fresh_brinjal.png'),
  (5, 'Carrots', 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&w=200&q=80'),
  (6, 'Spinach', 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=200&q=80'),
  (7, 'Capsicum', 'https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?auto=format&fit=crop&w=200&q=80'),
  (8, 'Broccoli', 'https://images.unsplash.com/photo-1583663848850-46af132dc08e?auto=format&fit=crop&w=200&q=80'),
  (9, 'Garlic', 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=200&q=80'),
  (10, 'Apples', 'https://images.unsplash.com/photo-1560806887-1e4cd0b6faa6?auto=format&fit=crop&w=200&q=80'),
  (11, 'Bananas', 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=200&q=80'),
  (12, 'Strawberries', 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=200&q=80'),
  (13, 'Oranges', 'https://images.unsplash.com/photo-1582979512210-99b6a53386f9?auto=format&fit=crop&w=200&q=80'),
  (14, 'Milk', 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=200&q=80'),
  (15, 'Butter', '/salted_butter.png'),
  (16, 'Cheese', 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=200&q=80'),
  (17, 'Yogurt', 'https://images.unsplash.com/photo-1571115177098-24eb42eb3dfc?auto=format&fit=crop&w=200&q=80'),
  (18, 'Paneer', 'https://images.unsplash.com/photo-1631452180519-c014fe946bc0?auto=format&fit=crop&w=200&q=80')
) AS starter (position, name, image)
WHERE NOT EXISTS (SELECT 1 FROM categories)
ORDER BY position;

--changeset marketplace:003-products
INSERT INTO products (id, name, price, mrp, unit, category, image, vendor, rating)
SELECT * FROM (VALUES
  ('1', 'Fresh Red Tomatoes', 4.99, 6.99, 'kg', 'Tomatoes', 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500&q=80', 'Green Valley Farm', 4.8),
  ('2', 'Farm Fresh Tomatoes', 3.50, 4.99, 'kg', 'Tomatoes', 'https://images.unsplash.com/photo-1558818498-28c1e002b655?w=500&q=80', 'Sunshine Produce', 4.5),
  ('3', 'Cherry Tomatoes', 6.00, 8.50, 'box', 'Tomatoes', '/cherry_tomatoes.png', 'Root Essentials', 4.9),
  ('4', 'Russet Potatoes', 2.10, 3.00, 'kg', 'Potatoes', 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=500&q=80', 'Green Valley Farm', 4.6),
  ('5', 'Sweet Potatoes', 3.20, 4.50, 'kg', 'Potatoes', '/sweet_potatoes.png', 'Root Essentials', 4.8),
  ('6', 'Red Onions', 1.80, 2.50, 'kg', 'Onions', '/red_onions.png', 'Sunshine Produce', 4.7),
  ('7', 'White Onions', 1.50, 2.20, 'kg', 'Onions', 'https://images.unsplash.com/photo-1580201092675-a0a6a6cafbb1?w=500&q=80', 'Green Valley Farm', 4.5),
  ('8', 'Fresh Brinjal', 2.20, 3.00, 'kg', 'Brinjal', '/fresh_brinjal.png', 'Green Valley Farm', 4.4),
  ('9', 'Baby Brinjal', 3.50, 4.99, 'kg', 'Brinjal', '/baby_brinjal.png', 'Root Essentials', 4.8),
  ('10', 'Farm Fresh Milk', 3.20, 4.20, 'L', 'Milk', 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=500&q=80', 'Happy Cows Dairy', 4.7),
  ('11', 'Pure Whole Milk', 4.00, 5.50, 'L', 'Milk', 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=500&q=80', 'Meadow Farms', 4.9),
  ('12', 'Fresh Farm Butter', 4.50, 6.00, '250g', 'Butter', 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=500&q=80', 'Meadow Farms', 4.9),
  ('13', 'Salted Butter Block', 3.80, 5.00, '250g', 'Butter', '/salted_butter.png', 'Happy Cows Dairy', 4.7),
  ('14', 'Fresh Carrots', 1.80, 2.50, 'bunch', 'Carrots', 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=500&q=80', 'Root Essentials', 4.9),
  ('15', 'Baby Carrots', 2.50, 3.50, 'bunch', 'Carrots', 'https://images.unsplash.com/photo-1582515073490-39981397c445?w=500&q=80', 'Sunshine Produce', 4.8),
  ('16', 'Fuji Apples', 4.00, 5.80, 'kg', 'Apples', 'https://images.unsplash.com/photo-1560806887-1e4cd0b6faa6?w=500&q=80', 'Orchard Farms', 4.8),
  ('17', 'Green Granny Smith', 3.50, 4.99, 'kg', 'Apples', 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=500&q=80', 'Happy Harvest', 4.7),
  ('18', 'Sweet Bananas', 1.99, 2.99, 'bunch', 'Bananas', 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=500&q=80', 'Sunshine Produce', 4.8),
  ('19', 'Plantains', 2.50, 3.60, 'bunch', 'Bananas', 'https://images.unsplash.com/photo-1603833665858-e61d17a86224?w=500&q=80', 'Tropical Farms', 4.5),
  ('20', 'Fresh Spinach', 2.00, 2.80, 'bunch', 'Spinach', 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500&q=80', 'Green Valley Farm', 4.9),
  ('21', 'Baby Spinach Pack', 3.50, 4.99, 'pack', 'Spinach', 'https://images.unsplash.com/photo-1622484211148-522db14e2c14?w=500&q=80', 'Meadow Farms', 4.8),
  ('22', 'Red Bell Pepper', 1.50, 2.20, 'item', 'Capsicum', 'https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?w=500&q=80', 'Root Essentials', 4.7),
  ('23', 'Mixed Bell Peppers', 4.00, 5.80, 'pack', 'Capsicum', 'https://images.unsplash.com/photo-1601275868399-45be508112fa?w=500&q=80', 'Happy Harvest', 4.8),
  ('24', 'Cheddar Block', 6.50, 8.99, '500g', 'Cheese', 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=500&q=80', 'Happy Cows Dairy', 4.9),
  ('25', 'Mozzarella', 5.00, 7.25, '250g', 'Cheese', 'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?w=500&q=80', 'Meadow Farms', 4.8),
  ('26', 'Greek Yogurt', 4.00, 5.80, 'tub', 'Yogurt', 'https://images.unsplash.com/photo-1571115177098-24eb42eb3dfc?w=500&q=80', 'Happy Cows Dairy', 4.8),
  ('27', 'Strawberry Yogurt', 4.50, 6.20, 'tub', 'Yogurt', 'https://images.unsplash.com/photo-1557925923-33b251d592cd?w=500&q=80', 'Meadow Farms', 4.7),
  ('28', 'Fresh Broccoli', 2.50, 3.60, 'head', 'Broccoli', 'https://images.unsplash.com/photo-1583663848850-46af132dc08e?w=500&q=80', 'Green Valley Farm', 4.8),
  ('29', 'Broccoli Florets', 3.50, 4.99, 'pack', 'Broccoli', 'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=500&q=80', 'Sunshine Produce', 4.5),
  ('30', 'Garlic Bulbs', 1.00, 1.50, 'pack', 'Garlic', 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500&q=80', 'Root Essentials', 4.9),
  ('31', 'Peeled Garlic', 2.00, 2.99, 'pack', 'Garlic', 'https://images.unsplash.com/photo-1587049352847-4d4b1a13437e?w=500&q=80', 'Happy Harvest', 4.7),
  ('32', 'Fresh Strawberries', 5.00, 7.25, 'box', 'Strawberries', 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=500&q=80', 'Orchard Farms', 4.9),
  ('33', 'Highland Strawberries', 6.50, 8.99, 'box', 'Strawberries', 'https://images.unsplash.com/photo-1518173946687-a4c8892bbd9f?w=500&q=80', 'Meadow Farms', 4.8),
  ('34', 'Navel Oranges', 3.00, 4.20, 'kg', 'Oranges', 'https://images.unsplash.com/photo-1582979512210-99b6a53386f9?w=500&q=80', 'Sunshine Produce', 4.6),
  ('35', 'Juicing Oranges', 2.50, 3.60, 'kg', 'Oranges', 'https://images.unsplash.com/photo-1547514701-42782101795e?w=500&q=80', 'Tropical Farms', 4.7),
  ('36', 'Fresh Paneer Block', 5.50, 7.99, '250g', 'Paneer', 'https://images.unsplash.com/photo-1631452180519-c014fe946bc0?w=500&q=80', 'Happy Cows Dairy', 4.8),
  ('37', 'Malai Paneer', 6.00, 8.50, '250g', 'Paneer', 'https://images.unsplash.com/photo-1589115715509-bba91b264e16?w=500&q=80', 'Meadow Farms', 4.9)
) AS starter
WHERE NOT EXISTS (SELECT 1 FROM products);
