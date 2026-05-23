import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { soundManager } from '../lib/sounds';
import { Button } from './Button';
import { World, Item, Recipe, InventoryItem, PlayerInventory } from '../types/database';
import { Inventory } from './Inventory';
import { CraftingMenu } from './CraftingMenu';
import { GameEngine, BLOCK_TYPES, ITEM_DATA } from '../lib/game';

interface SurvivalGameProps {
  world: World;
  onClose: () => void;
}

export function SurvivalGame({ world, onClose }: SurvivalGameProps) {
  const { user, settings } = useAuth();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<GameEngine | null>(null);
  const animationRef = useRef<number>(0);
  const breakTimerRef = useRef<{ x: number; y: number; z: number; block: number; progress: number; lastUpdate: number } | null>(null);
  const lastTimeRef = useRef<number>(0);

  const [gameState, setGameState] = useState({
    inventory: null as PlayerInventory | null,
    items: [] as Item[],
    recipes: [] as Recipe[],
    loading: true,
    showInventory: false,
    showCrafting: false,
  });

  const [player, setPlayer] = useState({
    health: 20,
    maxHealth: 20,
    selectedSlot: 0,
  });

  const [hotbarItems, setHotbarItems] = useState<Array<{ item_id: string; quantity: number } | null>>(
    Array(9).fill(null)
  );

  const [showInstructions, setShowInstructions] = useState(true);

  // Load game data
  useEffect(() => {
    if (user && world) {
      loadGameData();
    }
  }, [user, world]);

  // Initialize game engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || gameState.loading) return;

    let engine: GameEngine;
    if (world.world_data && Object.keys(world.world_data).length > 0) {
      engine = GameEngine.deserialize(world.world_data as Record<string, unknown>, canvas);
    } else {
      engine = new GameEngine(canvas, world.seed);
    }

    gameRef.current = engine;

    lastTimeRef.current = performance.now();

    // Game loop
    const gameLoop = (time: number) => {
      if (!gameRef.current) return;

      const dt = Math.min((time - lastTimeRef.current) / 1000, 0.1);
      lastTimeRef.current = time;

      gameRef.current.update(dt);
      gameRef.current.render();

      const p = gameRef.current.getPlayer();
      setPlayer({
        health: p.health,
        maxHealth: p.maxHealth,
        selectedSlot: p.selectedSlot,
      });

      animationRef.current = requestAnimationFrame(gameLoop);
    };

    animationRef.current = requestAnimationFrame(gameLoop);

    return () => {
      cancelAnimationFrame(animationRef.current);
      saveGameState();
    };
  }, [gameState.loading]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState.showInventory || gameState.showCrafting) {
        if (e.key === 'Escape') {
          setGameState(prev => ({ ...prev, showInventory: false, showCrafting: false }));
        }
        return;
      }

      if (gameRef.current) {
        gameRef.current.handleKeyDown(e.key);
      }

      switch (e.key.toLowerCase()) {
        case 'e':
          setGameState(prev => ({ ...prev, showInventory: true }));
          break;
        case 'c':
          setGameState(prev => ({ ...prev, showCrafting: true }));
          break;
        case 'escape':
          handleExit();
          break;
      }

      // Number keys for hotbar
      if (e.key >= '1' && e.key <= '9') {
        const slot = parseInt(e.key) - 1;
        setPlayer(prev => ({ ...prev, selectedSlot: slot }));
        if (gameRef.current) {
          gameRef.current.getPlayer().selectedSlot = slot;
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (gameRef.current) {
        gameRef.current.handleKeyUp(e.key);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameState.showInventory, gameState.showCrafting]);

  // Mouse controls
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (gameRef.current && document.pointerLockElement === canvas) {
        gameRef.current.handleMouseMove(e.movementX, e.movementY);
      }
    };

    const handleMouseDown = async (e: MouseEvent) => {
      if (!gameRef.current) return;

      // Request pointer lock on click
      if (document.pointerLockElement !== canvas) {
        canvas.requestPointerLock();
        return;
      }

      if (e.button === 0) {
        // Left click - break block
        const target = gameRef.current.getTargetBlock();
        if (target) {
          const block = gameRef.current.getBlock(target.x, target.y, target.z);
          const blockType = BLOCK_TYPES[block];
          if (blockType && blockType.hardness > 0) {
            breakTimerRef.current = {
              x: target.x,
              y: target.y,
              z: target.z,
              block,
              progress: 0,
              lastUpdate: Date.now(),
            };
          }
        }
      } else if (e.button === 2) {
        // Right click - place block
        handlePlaceBlock();
      }
    };

    const handleMouseUp = (e: MouseEvent) => {
      if (e.button === 0) {
        breakTimerRef.current = null;
      }
    };

    const handlePointerLockChange = () => {
      if (gameRef.current) {
        gameRef.current.setPointerLocked(document.pointerLockElement === canvas);
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const handleWheel = (e: WheelEvent) => {
      let newSlot = player.selectedSlot;
      if (e.deltaY > 0) {
        newSlot = (newSlot + 1) % 9;
      } else {
        newSlot = (newSlot - 1 + 9) % 9;
      }
      setPlayer(prev => ({ ...prev, selectedSlot: newSlot }));
      if (gameRef.current) {
        gameRef.current.getPlayer().selectedSlot = newSlot;
      }
    };

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('contextmenu', handleContextMenu);
    canvas.addEventListener('wheel', handleWheel);
    document.addEventListener('pointerlockchange', handlePointerLockChange);

    return () => {
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mousedown', handleMouseDown);
      canvas.removeEventListener('mouseup', handleMouseUp);
      canvas.removeEventListener('contextmenu', handleContextMenu);
      canvas.removeEventListener('wheel', handleWheel);
      document.removeEventListener('pointerlockchange', handlePointerLockChange);
    };
  }, [player.selectedSlot]);

  // Block breaking tick
  useEffect(() => {
    const breakTick = setInterval(() => {
      if (!gameRef.current || !breakTimerRef.current) return;

      const { x, y, z, block, lastUpdate } = breakTimerRef.current;
      const now = Date.now();
      const elapsed = now - lastUpdate;

      const currentBlock = gameRef.current.getBlock(x, y, z);
      if (currentBlock !== block) {
        breakTimerRef.current = null;
        return;
      }

      const blockType = BLOCK_TYPES[block];
      if (!blockType || blockType.hardness <= 0) {
        breakTimerRef.current = null;
        return;
      }

      const breakTime = blockType.hardness * 1000;
      const newProgress = breakTimerRef.current.progress + elapsed / breakTime;
      breakTimerRef.current.progress = newProgress;
      breakTimerRef.current.lastUpdate = now;

      if (newProgress > 0.2 && newProgress < 1) {
        soundManager.playBlockHit(newProgress);
      }

      if (newProgress >= 1) {
        const result = gameRef.current.breakBlock();
        if (result && result.success && result.drop) {
          addToInventory(result.drop, 1);
          soundManager.playBlockBreak();
        }
        breakTimerRef.current = null;
      }
    }, 50);

    return () => clearInterval(breakTick);
  }, []);

  const loadGameData = async () => {
    const [itemsRes, recipesRes, inventoryRes] = await Promise.all([
      supabase.from('items').select('*'),
      supabase.from('recipes').select('*'),
      supabase
        .from('player_inventory')
        .select('*')
        .eq('user_id', user!.id)
        .eq('world_id', world.id)
        .maybeSingle(),
    ]);

    const items = itemsRes.data || [];
    const recipes = recipesRes.data || [];

    setGameState(prev => ({ ...prev, items, recipes }));

    if (inventoryRes.data) {
      setGameState(prev => ({ ...prev, inventory: inventoryRes.data }));
      updateHotbarDisplay(inventoryRes.data);
    } else {
      const { data: newInventory } = await supabase
        .from('player_inventory')
        .insert({
          user_id: user!.id,
          world_id: world.id,
          items: [],
          hotbar_selected: 0,
        })
        .select()
        .single();

      setGameState(prev => ({ ...prev, inventory: newInventory }));
    }

    setGameState(prev => ({ ...prev, loading: false }));
  };

  const updateHotbarDisplay = (inv: PlayerInventory) => {
    const hotbar: Array<{ item_id: string; quantity: number } | null> = Array(9).fill(null);
    inv.items.forEach(item => {
      if (item.slot >= 0 && item.slot < 9) {
        hotbar[item.slot] = { item_id: item.item_id, quantity: item.quantity };
      }
    });
    setHotbarItems(hotbar);
  };

  const getItemById = useCallback((id: string) => gameState.items.find(i => i.id === id), [gameState.items]);

  const getItemByName = (name: string): Item | undefined => {
    return gameState.items.find(i => i.name.toLowerCase() === name.toLowerCase());
  };

  const addToInventory = async (itemId: string, quantity: number = 1) => {
    if (!gameState.inventory) return;

    const item = getItemById(itemId) || getItemByName(itemId);
    if (!item) return;

    const existingItem = gameState.inventory.items.find(i => i.item_id === item.id);
    let newItems: InventoryItem[];

    if (existingItem) {
      const newQuantity = Math.min(existingItem.quantity + quantity, item.max_stack);
      newItems = gameState.inventory.items.map(i =>
        i.item_id === item.id ? { ...i, quantity: newQuantity } : i
      );
    } else {
      const emptySlot = findEmptySlot(gameState.inventory.items);
      if (emptySlot === -1) {
        soundManager.playError();
        return;
      }
      newItems = [...gameState.inventory.items, { item_id: item.id, quantity, slot: emptySlot }];
    }

    const { data } = await supabase
      .from('player_inventory')
      .update({ items: newItems })
      .eq('id', gameState.inventory.id)
      .select()
      .single();

    if (data) {
      setGameState(prev => ({ ...prev, inventory: data }));
      updateHotbarDisplay(data);
      soundManager.playPickup();
    }
  };

  const removeFromInventory = async (itemId: string, quantity: number = 1) => {
    if (!gameState.inventory) return;

    const existingItem = gameState.inventory.items.find(i => i.item_id === itemId);
    if (!existingItem) return;

    let newItems: InventoryItem[];

    if (existingItem.quantity <= quantity) {
      newItems = gameState.inventory.items.filter(i => i.item_id !== itemId);
    } else {
      newItems = gameState.inventory.items.map(i =>
        i.item_id === itemId ? { ...i, quantity: i.quantity - quantity } : i
      );
    }

    const { data } = await supabase
      .from('player_inventory')
      .update({ items: newItems })
      .eq('id', gameState.inventory.id)
      .select()
      .single();

    if (data) {
      setGameState(prev => ({ ...prev, inventory: data }));
      updateHotbarDisplay(data);
    }
  };

  const findEmptySlot = (items: InventoryItem[]): number => {
    const usedSlots = new Set(items.map(i => i.slot));
    for (let i = 0; i < 36; i++) {
      if (!usedSlots.has(i)) return i;
    }
    return -1;
  };

  const handlePlaceBlock = () => {
    if (!gameRef.current || !gameState.inventory) return;

    const selectedItem = hotbarItems[player.selectedSlot];
    if (!selectedItem) return;

    const item = getItemById(selectedItem.item_id);
    if (!item) return;

    const itemData = ITEM_DATA[item.name.toLowerCase().replace(' ', '_')];
    if (!itemData?.placeBlock) return;

    const result = gameRef.current.placeBlock(itemData.placeBlock);
    if (result && result.success) {
      removeFromInventory(item.id, 1);
      soundManager.playBlockPlace();
    }
  };

  const craft = async (recipe: Recipe) => {
    if (!gameState.inventory) return;

    for (const ingredient of recipe.ingredients) {
      const itemId = ingredient.item_id ||
        gameState.items.find(i => i.name === ingredient.item_name)?.id;
      if (!itemId) continue;

      const invItem = gameState.inventory.items.find(i => i.item_id === itemId);
      if (!invItem || invItem.quantity < ingredient.quantity) {
        soundManager.playError();
        return;
      }
    }

    for (const ingredient of recipe.ingredients) {
      const itemId = ingredient.item_id ||
        gameState.items.find(i => i.name === ingredient.item_name)?.id;
      if (itemId) {
        await removeFromInventory(itemId, ingredient.quantity);
      }
    }

    await addToInventory(recipe.result_item_id, recipe.result_quantity);
    soundManager.playCraft();
  };

  const saveGameState = async () => {
    if (!gameRef.current || !user) return;

    const worldData = gameRef.current.serialize();

    await supabase
      .from('worlds')
      .update({
        world_data: worldData,
        last_played: new Date().toISOString(),
      })
      .eq('id', world.id);
  };

  const handleExit = async () => {
    await saveGameState();
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
    onClose();
  };

  const getItemEmoji = (icon: string): string => {
    const emojis: Record<string, string> = {
      cube: '\u{1F4E6}',
      ingot: '\u{1F529}',
      diamond: '\u{1F48E}',
      stick: '\u{1F962}',
      pickaxe: '\u{26CF}',
      sword: '\u{2694}',
      table: '\u{1FA7A}',
      furnace: '\u{1F525}',
    };
    return emojis[icon] || '\u{1F4E6}';
  };

  if (gameState.loading) {
    return (
      <div className="fixed inset-0 bg-stone-900 flex items-center justify-center z-50">
        <div className="text-stone-300" style={{ fontFamily: "'Press Start 2P', monospace" }}>
          Loading world...
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-40 bg-black">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ display: 'block' }}
      />

      {/* Crosshair */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
        <div className="w-8 h-8 flex items-center justify-center">
          <div className="w-0.5 h-4 bg-white absolute" />
          <div className="w-4 h-0.5 bg-white absolute" />
        </div>
      </div>

      {/* Instructions overlay */}
      {showInstructions && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <div className="bg-black/70 p-8 rounded text-center pointer-events-auto">
            <h2 className="text-2xl text-white mb-4" style={{ fontFamily: "'Press Start 2P', monospace" }}>
              Click to Play
            </h2>
            <div className="text-stone-300 text-sm space-y-2" style={{ fontFamily: "'Press Start 2P', monospace" }}>
              <p>WASD - Move</p>
              <p>Space - Jump</p>
              <p>Mouse - Look around</p>
              <p>Left Click - Break block</p>
              <p>Right Click - Place block</p>
              <p>E - Inventory</p>
              <p>C - Crafting</p>
              <p>1-9 or Scroll - Select hotbar</p>
              <p>Shift - Sprint</p>
            </div>
            <button
              className="mt-4 px-6 py-2 bg-amber-600 text-white rounded"
              onClick={() => setShowInstructions(false)}
              style={{ fontFamily: "'Press Start 2P', monospace" }}
            >
              Got it!
            </button>
          </div>
        </div>
      )}

      {/* HUD */}
      <div className="absolute top-4 left-4 pointer-events-auto">
        <Button size="sm" variant="danger" onClick={handleExit}>
          Exit World
        </Button>
      </div>

      {/* Health bar */}
      <div className="absolute bottom-24 left-1/2 -translate-x-1/2">
        <div className="flex gap-1">
          {Array.from({ length: 10 }).map((_, i) => (
            <div
              key={i}
              className={`w-4 h-4 ${i < Math.ceil(player.health / 2) ? 'bg-red-500' : 'bg-stone-700'}`}
              style={{ imageRendering: 'pixelated' }}
            />
          ))}
        </div>
      </div>

      {/* Hotbar */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-auto">
        <div className="bg-stone-900/80 border-2 border-stone-600 p-1 flex gap-0.5">
          {hotbarItems.map((item, index) => {
            const itemData = item ? getItemById(item.item_id) : null;
            return (
              <div
                key={index}
                className={`w-12 h-12 bg-stone-800 border-2 flex items-center justify-center relative
                  ${index === player.selectedSlot ? 'border-amber-400' : 'border-stone-600'}
                  hover:border-stone-400 transition-colors cursor-pointer`}
                onClick={() => {
                  setPlayer(prev => ({ ...prev, selectedSlot: index }));
                  if (gameRef.current) {
                    gameRef.current.getPlayer().selectedSlot = index;
                  }
                }}
              >
                {itemData && (
                  <>
                    <span className="text-2xl">{getItemEmoji(itemData.icon)}</span>
                    {item && item.quantity > 1 && (
                      <span
                        className="absolute bottom-0 right-1 text-white text-xs"
                        style={{ fontFamily: "'Press Start 2P', monospace", fontSize: '8px' }}
                      >
                        {item.quantity}
                      </span>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected item name */}
      {hotbarItems[player.selectedSlot] && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 text-white text-sm" style={{ fontFamily: "'Press Start 2P', monospace" }}>
          {getItemById(hotbarItems[player.selectedSlot]!.item_id)?.name}
        </div>
      )}

      {/* Inventory Modal */}
      {gameState.showInventory && gameState.inventory && (
        <div className="absolute inset-0" onClick={() => setGameState(prev => ({ ...prev, showInventory: false }))}>
          <div className="absolute inset-0 bg-black/70" />
          <div className="absolute inset-0 flex items-center justify-center" onClick={e => e.stopPropagation()}>
            <Inventory
              inventory={gameState.inventory}
              items={gameState.items}
              onClose={() => setGameState(prev => ({ ...prev, showInventory: false }))}
              onSelectItem={() => {}}
            />
          </div>
        </div>
      )}

      {/* Crafting Modal */}
      {gameState.showCrafting && (
        <div className="absolute inset-0" onClick={() => setGameState(prev => ({ ...prev, showCrafting: false }))}>
          <div className="absolute inset-0 bg-black/70" />
          <div className="absolute inset-0 flex items-center justify-center" onClick={e => e.stopPropagation()}>
            <CraftingMenu
              recipes={gameState.recipes}
              items={gameState.items}
              inventory={gameState.inventory}
              onCraft={craft}
              onClose={() => setGameState(prev => ({ ...prev, showCrafting: false }))}
            />
          </div>
        </div>
      )}
    </div>
  );
}
