-- Seed menu items for the sushi restaurant
-- Categories: Nigiri, Maki, Temaki, Drinks

insert into menu_items (name, description, price, category, available, sort_order) values

-- Nigiri
('Salmon Nigiri', 'Fresh Atlantic salmon over seasoned rice', 4.50, 'Nigiri', true, 1),
('Tuna Nigiri', 'Premium bluefin tuna over seasoned rice', 5.00, 'Nigiri', true, 2),
('Shrimp Nigiri', 'Lightly blanched tiger shrimp over seasoned rice', 4.00, 'Nigiri', true, 3),
('Yellowtail Nigiri', 'Buttery yellowtail (hamachi) over seasoned rice', 5.50, 'Nigiri', true, 4),

-- Maki
('California Roll (8 pcs)', 'Crab, avocado, cucumber — a classic favourite', 9.50, 'Maki', true, 1),
('Spicy Tuna Roll (8 pcs)', 'Spicy tuna, cucumber, sesame seeds', 11.00, 'Maki', true, 2),
('Dragon Roll (8 pcs)', 'Shrimp tempura inside, avocado & eel sauce on top', 13.50, 'Maki', true, 3),
('Veggie Roll (8 pcs)', 'Cucumber, avocado, pickled radish, sesame', 8.00, 'Maki', true, 4),

-- Temaki
('Salmon Temaki', 'Hand-rolled cone with fresh salmon, avocado & mayo', 7.50, 'Temaki', true, 1),
('Tuna Temaki', 'Hand-rolled cone with tuna, cucumber & spicy sauce', 8.00, 'Temaki', true, 2),
('Ebi Temaki', 'Hand-rolled cone with shrimp tempura & lettuce', 7.50, 'Temaki', true, 3),

-- Drinks
('Miso Soup', 'Traditional dashi broth with tofu and wakame', 3.00, 'Drinks', true, 1),
('Green Tea (hot)', 'Premium Japanese sencha green tea', 2.50, 'Drinks', true, 2),
('Ramune Soda', 'Japanese marble soda — assorted flavours', 3.50, 'Drinks', true, 3),
('Sake (180ml)', 'Chilled junmai sake — clean and dry', 8.00, 'Drinks', true, 4);
