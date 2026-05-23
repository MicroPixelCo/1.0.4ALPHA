/*
  # Expand Items and Blocks for Survival Gameplay

  Adds additional items, blocks, and recipes for the full survival experience.

  1. New Items
    - Coal, Gold Ore, Iron Ingot, Gold Ingot
    - Sand, Gravel
    - Diamond tools and weapons
    - Stone tools and weapons

  2. New Blocks
    - Coal Ore, Gold Ore
    - Sand, Gravel

  3. New Recipes
    - Iron and Diamond tool recipes
    - Smelting recipes for ingots
*/

-- Add additional items
INSERT INTO items (name, description, icon, max_stack, rarity) VALUES
  ('Coal', 'Used for fuel and torches', 'cube', 64, 'common'),
  ('Iron Ingot', 'Refined iron for crafting', 'ingot', 64, 'uncommon'),
  ('Gold Ingot', 'Refined gold for crafting', 'ingot', 64, 'rare'),
  ('Sand', 'Sandy material', 'cube', 64, 'common'),
  ('Gravel', 'Loose rocks', 'cube', 64, 'common'),
  ('Stone Pickaxe', 'Better mining tool', 'pickaxe', 1, 'common'),
  ('Iron Pickaxe', 'Advanced mining tool', 'pickaxe', 1, 'uncommon'),
  ('Diamond Pickaxe', 'Best mining tool', 'pickaxe', 1, 'rare'),
  ('Stone Sword', 'Better weapon', 'sword', 1, 'common'),
  ('Iron Sword', 'Advanced weapon', 'sword', 1, 'uncommon'),
  ('Diamond Sword', 'Best weapon', 'sword', 1, 'rare')
ON CONFLICT DO NOTHING;

-- Insert blocks with drop items
DO $$
DECLARE
  dirt_item_id uuid;
  stone_item_id uuid;
  wood_item_id uuid;
  iron_ore_item_id uuid;
  diamond_item_id uuid;
  coal_item_id uuid;
  gold_ore_item_id uuid;
  sand_item_id uuid;
  gravel_item_id uuid;
BEGIN
  SELECT id INTO dirt_item_id FROM items WHERE name = 'Dirt' LIMIT 1;
  SELECT id INTO stone_item_id FROM items WHERE name = 'Stone' LIMIT 1;
  SELECT id INTO wood_item_id FROM items WHERE name = 'Wood' LIMIT 1;
  SELECT id INTO iron_ore_item_id FROM items WHERE name = 'Iron Ore' LIMIT 1;
  SELECT id INTO diamond_item_id FROM items WHERE name = 'Diamond' LIMIT 1;
  SELECT id INTO coal_item_id FROM items WHERE name = 'Coal' LIMIT 1;
  SELECT id INTO gold_ore_item_id FROM items WHERE name = 'Gold Ore' LIMIT 1;
  SELECT id INTO sand_item_id FROM items WHERE name = 'Sand' LIMIT 1;
  SELECT id INTO gravel_item_id FROM items WHERE name = 'Gravel' LIMIT 1;

  -- Insert Coal Ore block
  INSERT INTO blocks (name, hardness, requires_tool, drop_item_id)
  SELECT 'Coal Ore', 2.5, 'pickaxe', coal_item_id
  WHERE NOT EXISTS (SELECT 1 FROM blocks WHERE name = 'Coal Ore');

  -- Insert Gold Ore block
  INSERT INTO blocks (name, hardness, requires_tool, drop_item_id)
  SELECT 'Gold Ore', 3.5, 'pickaxe', gold_ore_item_id
  WHERE NOT EXISTS (SELECT 1 FROM blocks WHERE name = 'Gold Ore');

  -- Insert Sand block
  INSERT INTO blocks (name, hardness, requires_tool, drop_item_id)
  SELECT 'Sand Block', 0.5, NULL, sand_item_id
  WHERE NOT EXISTS (SELECT 1 FROM blocks WHERE name = 'Sand Block');

  -- Insert Gravel block
  INSERT INTO blocks (name, hardness, requires_tool, drop_item_id)
  SELECT 'Gravel Block', 0.6, NULL, gravel_item_id
  WHERE NOT EXISTS (SELECT 1 FROM blocks WHERE name = 'Gravel Block');
END $$;

-- Insert recipes
INSERT INTO recipes (result_item_id, result_quantity, ingredients, crafting_time)
SELECT 
  (SELECT id FROM items WHERE name = 'Stone Pickaxe' LIMIT 1),
  1,
  '[{"item_name": "Stone", "quantity": 3}, {"item_name": "Stick", "quantity": 2}]'::jsonb,
  0
WHERE NOT EXISTS (SELECT 1 FROM recipes WHERE result_item_id = (SELECT id FROM items WHERE name = 'Stone Pickaxe' LIMIT 1));

INSERT INTO recipes (result_item_id, result_quantity, ingredients, crafting_time)
SELECT 
  (SELECT id FROM items WHERE name = 'Iron Pickaxe' LIMIT 1),
  1,
  '[{"item_name": "Iron Ingot", "quantity": 3}, {"item_name": "Stick", "quantity": 2}]'::jsonb,
  0
WHERE NOT EXISTS (SELECT 1 FROM recipes WHERE result_item_id = (SELECT id FROM items WHERE name = 'Iron Pickaxe' LIMIT 1));

INSERT INTO recipes (result_item_id, result_quantity, ingredients, crafting_time)
SELECT 
  (SELECT id FROM items WHERE name = 'Diamond Pickaxe' LIMIT 1),
  1,
  '[{"item_name": "Diamond", "quantity": 3}, {"item_name": "Stick", "quantity": 2}]'::jsonb,
  0
WHERE NOT EXISTS (SELECT 1 FROM recipes WHERE result_item_id = (SELECT id FROM items WHERE name = 'Diamond Pickaxe' LIMIT 1));

INSERT INTO recipes (result_item_id, result_quantity, ingredients, crafting_time)
SELECT 
  (SELECT id FROM items WHERE name = 'Stone Sword' LIMIT 1),
  1,
  '[{"item_name": "Stone", "quantity": 2}, {"item_name": "Stick", "quantity": 1}]'::jsonb,
  0
WHERE NOT EXISTS (SELECT 1 FROM recipes WHERE result_item_id = (SELECT id FROM items WHERE name = 'Stone Sword' LIMIT 1));

INSERT INTO recipes (result_item_id, result_quantity, ingredients, crafting_time)
SELECT 
  (SELECT id FROM items WHERE name = 'Iron Sword' LIMIT 1),
  1,
  '[{"item_name": "Iron Ingot", "quantity": 2}, {"item_name": "Stick", "quantity": 1}]'::jsonb,
  0
WHERE NOT EXISTS (SELECT 1 FROM recipes WHERE result_item_id = (SELECT id FROM items WHERE name = 'Iron Sword' LIMIT 1));

INSERT INTO recipes (result_item_id, result_quantity, ingredients, crafting_time)
SELECT 
  (SELECT id FROM items WHERE name = 'Diamond Sword' LIMIT 1),
  1,
  '[{"item_name": "Diamond", "quantity": 2}, {"item_name": "Stick", "quantity": 1}]'::jsonb,
  0
WHERE NOT EXISTS (SELECT 1 FROM recipes WHERE result_item_id = (SELECT id FROM items WHERE name = 'Diamond Sword' LIMIT 1));

-- Smelting recipes
INSERT INTO recipes (result_item_id, result_quantity, ingredients, crafting_time)
SELECT 
  (SELECT id FROM items WHERE name = 'Iron Ingot' LIMIT 1),
  1,
  '[{"item_name": "Iron Ore", "quantity": 1}]'::jsonb,
  3
WHERE NOT EXISTS (SELECT 1 FROM recipes WHERE result_item_id = (SELECT id FROM items WHERE name = 'Iron Ingot' LIMIT 1));

INSERT INTO recipes (result_item_id, result_quantity, ingredients, crafting_time)
SELECT 
  (SELECT id FROM items WHERE name = 'Gold Ingot' LIMIT 1),
  1,
  '[{"item_name": "Gold Ore", "quantity": 1}]'::jsonb,
  3
WHERE NOT EXISTS (SELECT 1 FROM recipes WHERE result_item_id = (SELECT id FROM items WHERE name = 'Gold Ingot' LIMIT 1));
