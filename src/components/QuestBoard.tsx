import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Coins,
  Gift,
  Heart,
  Plus,
  RotateCcw,
  ScrollText,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';

type QuestStatus = 'available' | 'active' | 'completed';
type QuestCategory = 'Main Story' | 'Gather' | 'Combat' | 'Crafting' | 'Romance';

interface VillageQuest {
  id: string;
  title: string;
  giver: string;
  giverRole: string;
  portraitSrc: string;
  category: QuestCategory;
  description: string;
  objectiveLabel: string;
  progress: number;
  target: number;
  rewardGold: number;
  rewardXp: number;
  rewardItem: string;
  bondBonus: number;
  status: QuestStatus;
  claimed?: boolean;
  isCustom?: boolean;
}

interface QuestBoardState {
  gold: number;
  xp: number;
  bonds: Record<string, number>;
  claimedItems: string[];
  quests: VillageQuest[];
}

const STORAGE_KEY = 'aetheria_quest_board_v1';
const QUEST_PANEL_SRC = '/src/assets/images/p1_ui_crafting_quest_panels_1797784892410.jpg';

const NPC_DIRECTORY = [
  { name: 'Kael', role: 'Dragon-Hunter Knight', portrait: '/src/assets/images/npc_kael_portrait_1797716418994.jpg' },
  { name: 'Mira', role: 'Village Baker', portrait: '/src/assets/images/npc_mira_portrait_1797717754871.jpg' },
  { name: 'Elara', role: 'Herbal Apothecary', portrait: '/src/assets/images/npc_elara_portrait_1797717755102.jpg' },
  { name: 'Sera', role: 'Guild Mage', portrait: '/src/assets/images/npc_sera_portrait_1797717760110.jpg' },
  { name: 'Rhea', role: 'Master Blacksmith', portrait: '/src/assets/images/npc_rhea_portrait_1797720859676.jpg' },
  { name: 'Darius', role: 'Tavern-Inn Keeper', portrait: '/src/assets/images/npc_darius_portrait_1797720866601.jpg' },
  { name: 'Rowan', role: 'Forest Ranger', portrait: '/src/assets/images/npc_rowan_portrait_1797721708625.jpg' },
  { name: 'Lyra', role: 'Astronomer', portrait: '/src/assets/images/npc_lyra_portrait_1797720865860.jpg' },
  { name: 'Fiora', role: 'Boutique Tailor', portrait: '/src/assets/images/npc_fiora_portrait_1797721707997.jpg' },
] as const;

const INITIAL_QUESTS: VillageQuest[] = [
  {
    id: 'q-vharnox-omen',
    title: 'Embers on the Northern Ridge',
    giver: 'Kael',
    giverRole: 'Dragon-Hunter Knight',
    portraitSrc: NPC_DIRECTORY[0].portrait,
    category: 'Main Story',
    description:
      'Investigate the scorched watchstones beyond the village gate and inspect signs of Vharnox stirring inside the volcanic caldera.',
    objectiveLabel: 'Scout Ridge Beacons',
    progress: 1,
    target: 3,
    rewardGold: 450,
    rewardXp: 320,
    rewardItem: 'Dragon-Ward Charm',
    bondBonus: 2,
    status: 'active',
  },
  {
    id: 'q-mira-flour',
    title: 'Morning Harvest for the Bakery',
    giver: 'Mira',
    giverRole: 'Village Baker',
    portraitSrc: NPC_DIRECTORY[1].portrait,
    category: 'Gather',
    description:
      'Mira is running low before the lantern festival. Gather fresh Sunwheat and farm eggs so the village oven stays warm.',
    objectiveLabel: 'Deliver Sunwheat & Eggs',
    progress: 2,
    target: 4,
    rewardGold: 180,
    rewardXp: 110,
    rewardItem: 'Warm Berry Pie ×2',
    bondBonus: 1,
    status: 'active',
  },
  {
    id: 'q-elara-moonherbs',
    title: 'Moonpetal Herbs of the Deep Grove',
    giver: 'Elara',
    giverRole: 'Herbal Apothecary',
    portraitSrc: NPC_DIRECTORY[2].portrait,
    category: 'Gather',
    description:
      'Collect glowing forest herbs from the Enchanted Forest clearing so Elara can brew restorative tonics for village travelers.',
    objectiveLabel: 'Gather Moonpetal Herbs',
    progress: 0,
    target: 5,
    rewardGold: 220,
    rewardXp: 140,
    rewardItem: 'Greater Healing Elixir ×2',
    bondBonus: 1,
    status: 'available',
  },
  {
    id: 'q-rowan-wolves',
    title: 'Protect the Timber Crossing',
    giver: 'Rowan',
    giverRole: 'Forest Ranger',
    portraitSrc: NPC_DIRECTORY[6].portrait,
    category: 'Combat',
    description:
      'Thornwolves have crept closer to the eastern bridge. Clear the pack safely so woodcutters can return before nightfall.',
    objectiveLabel: 'Defeat Thornwolves',
    progress: 0,
    target: 3,
    rewardGold: 340,
    rewardXp: 240,
    rewardItem: 'Ranger Leather Bracers',
    bondBonus: 2,
    status: 'available',
  },
  {
    id: 'q-rhea-ingots',
    title: 'Iron Ingots for the Village Forge',
    giver: 'Rhea',
    giverRole: 'Master Blacksmith',
    portraitSrc: NPC_DIRECTORY[4].portrait,
    category: 'Crafting',
    description:
      'Smelt sturdy iron bars at the home furnace so Rhea can temper upgraded shields for the frontier guard outpost.',
    objectiveLabel: 'Smelt Iron Ingots',
    progress: 0,
    target: 4,
    rewardGold: 300,
    rewardXp: 200,
    rewardItem: 'Tempered Steel Blade',
    bondBonus: 1,
    status: 'available',
  },
  {
    id: 'q-lyra-lantern',
    title: 'Stargazing on Observatory Hill',
    giver: 'Lyra',
    giverRole: 'Astronomer',
    portraitSrc: NPC_DIRECTORY[7].portrait,
    category: 'Romance',
    description:
      'Bring a glowing sky lantern and cup of spiced tea to Lyra after dusk to chart the constellation linked to your lost memories.',
    objectiveLabel: 'Bring Evening Gift',
    progress: 0,
    target: 1,
    rewardGold: 150,
    rewardXp: 160,
    rewardItem: 'Starlight Keepsake Pin',
    bondBonus: 3,
    status: 'available',
  },
  {
    id: 'q-darius-inn-wood',
    title: 'Firewood for the Hearth Tavern',
    giver: 'Darius',
    giverRole: 'Tavern-Inn Keeper',
    portraitSrc: NPC_DIRECTORY[5].portrait,
    category: 'Gather',
    description: 'Delivered seasoned oak bundles to keep the tavern hearth blazing through the chilly rainstorm.',
    objectiveLabel: 'Deliver Oak Logs',
    progress: 6,
    target: 6,
    rewardGold: 160,
    rewardXp: 90,
    rewardItem: 'Dragon-Spice Curry',
    bondBonus: 1,
    status: 'completed',
    claimed: true,
  },
];

const DEFAULT_STATE: QuestBoardState = {
  gold: 620,
  xp: 280,
  bonds: { Darius: 1, Mira: 1, Kael: 1 },
  claimedItems: ['Dragon-Spice Curry'],
  quests: INITIAL_QUESTS,
};

function loadInitialState(): QuestBoardState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as QuestBoardState;
    if (!Array.isArray(parsed.quests)) return DEFAULT_STATE;
    return parsed;
  } catch {
    return DEFAULT_STATE;
  }
}

export function QuestBoard() {
  const [state, setState] = useState<QuestBoardState>(loadInitialState);
  const [statusTab, setStatusTab] = useState<QuestStatus>('active');
  const [categoryFilter, setCategoryFilter] = useState<'All' | QuestCategory>('All');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const bannerCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Create form state
  const [newTitle, setNewTitle] = useState('');
  const [newGiverIdx, setNewGiverIdx] = useState(1);
  const [newCategory, setNewCategory] = useState<QuestCategory>('Gather');
  const [newDesc, setNewDesc] = useState('');
  const [newObjective, setNewObjective] = useState('');
  const [newTarget, setNewTarget] = useState(3);
  const [newGold, setNewGold] = useState(200);
  const [newItem, setNewItem] = useState('Village Thank-You Basket');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues in restricted iframes
    }
  }, [state]);

  // Slice bottom-left Quest Corkboard panel cleanly out of p1_ui_crafting_quest_panels
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      const canvas = bannerCanvasRef.current;
      if (!canvas) return;
      const sx = 0;
      const sy = Math.floor(img.naturalHeight * 0.5);
      const sw = Math.floor(img.naturalWidth * 0.5);
      const sh = Math.floor(img.naturalHeight * 0.5);

      const off = document.createElement('canvas');
      off.width = sw;
      off.height = sh;
      const octx = off.getContext('2d');
      if (!octx) return;
      octx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
      const imgData = octx.getImageData(0, 0, sw, sh);
      const p = imgData.data;
      for (let i = 0; i < p.length; i += 4) {
        const r = p[i];
        const g = p[i + 1];
        const b = p[i + 2];
        if (r > 185 && b > 175 && g < 110 && r + b - 2 * g > 200) {
          p[i + 3] = 0;
        }
      }
      octx.putImageData(imgData, 0, 0);

      canvas.width = sw;
      canvas.height = sh;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, sw, sh);
      ctx.drawImage(off, 0, 0);
    };
    img.src = QUEST_PANEL_SRC;
  }, []);

  const showNotice = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const counts = useMemo(() => {
    return {
      available: state.quests.filter((q) => q.status === 'available').length,
      active: state.quests.filter((q) => q.status === 'active').length,
      completed: state.quests.filter((q) => q.status === 'completed').length,
    };
  }, [state.quests]);

  const filteredQuests = useMemo(() => {
    return state.quests.filter((q) => {
      if (q.status !== statusTab) return false;
      if (categoryFilter !== 'All' && q.category !== categoryFilter) return false;
      return true;
    });
  }, [state.quests, statusTab, categoryFilter]);

  const acceptQuest = (id: string) => {
    const q = state.quests.find((item) => item.id === id);
    if (!q) return;
    setState((prev) => ({
      ...prev,
      quests: prev.quests.map((item) =>
        item.id === id ? { ...item, status: 'active' } : item
      ),
    }));
    showNotice(`Accepted "${q.title}" from ${q.giver}.`);
  };

  const abandonQuest = (id: string) => {
    setState((prev) => ({
      ...prev,
      quests: prev.quests.map((item) =>
        item.id === id ? { ...item, status: 'available', progress: 0 } : item
      ),
    }));
  };

  const incrementProgress = (id: string) => {
    setState((prev) => ({
      ...prev,
      quests: prev.quests.map((item) => {
        if (item.id !== id) return item;
        const next = Math.min(item.target, item.progress + 1);
        return { ...item, progress: next };
      }),
    }));
  };

  const claimReward = (id: string) => {
    const q = state.quests.find((item) => item.id === id);
    if (!q || q.claimed || q.progress < q.target) return;
    setState((prev) => ({
      ...prev,
      gold: prev.gold + q.rewardGold,
      xp: prev.xp + q.rewardXp,
      bonds: {
        ...prev.bonds,
        [q.giver]: (prev.bonds[q.giver] ?? 0) + q.bondBonus,
      },
      claimedItems: [q.rewardItem, ...prev.claimedItems].slice(0, 8),
      quests: prev.quests.map((item) =>
        item.id === id ? { ...item, status: 'completed', claimed: true } : item
      ),
    }));
    showNotice(`Claimed +${q.rewardGold}G, +${q.rewardXp} XP & ${q.rewardItem}!`);
  };

  const deleteCustomQuest = (id: string) => {
    setState((prev) => ({
      ...prev,
      quests: prev.quests.filter((q) => q.id !== id),
    }));
  };

  const handleCreateQuest = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title) return;
    const npc = NPC_DIRECTORY[newGiverIdx] ?? NPC_DIRECTORY[0];
    const created: VillageQuest = {
      id: `q-custom-${Date.now()}`,
      title,
      giver: npc.name,
      giverRole: npc.role,
      portraitSrc: npc.portrait,
      category: newCategory,
      description: newDesc.trim() || `Village favor requested by ${npc.name}.`,
      objectiveLabel: newObjective.trim() || 'Complete Objective',
      progress: 0,
      target: Math.max(1, Math.min(20, Number(newTarget) || 1)),
      rewardGold: Math.max(10, Number(newGold) || 100),
      rewardXp: Math.max(20, Math.round((Number(newGold) || 100) * 0.65)),
      rewardItem: newItem.trim() || 'Village Gift Pouch',
      bondBonus: newCategory === 'Romance' ? 3 : 1,
      status: 'available',
      isCustom: true,
    };
    setState((prev) => ({
      ...prev,
      quests: [created, ...prev.quests],
    }));
    setStatusTab('available');
    setCategoryFilter('All');
    setShowCreateForm(false);
    setNewTitle('');
    setNewDesc('');
    setNewObjective('');
    showNotice(`Posted "${created.title}" to the village board.`);
  };

  const handleReset = () => {
    setState(DEFAULT_STATE);
    setStatusTab('active');
    setCategoryFilter('All');
    showNotice('Quest Board reset to default village requests.');
  };

  const totalBonds = Object.values(state.bonds).reduce((sum, v) => sum + v, 0);

  return (
    <section id="quests" className="scroll-mt-20 border-t border-[#e4e4e0] py-16 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
        {/* Header Row */}
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-medium text-[#626269]">
              Interactive Gameplay System <span aria-hidden="true">·</span> Village Requests
            </p>
            <h2 className="mt-1 text-3xl font-semibold tracking-tight text-[#161618]">
              Village Quest Board
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#52525b]">
              Accept town notices, track real-time objective progress, and claim gold, XP, items,
              and NPC bond hearts. Progress is saved locally in your browser.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowCreateForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563eb] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1d4ed8] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Post Request
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4d4cf] bg-white px-3.5 py-2 text-xs font-medium text-[#52525b] transition-colors hover:border-[#161618] hover:text-[#161618] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* Reward Ledger Strip + Pixel-Art Board Preview */}
        <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-4 flex items-center justify-center overflow-hidden rounded-2xl border border-[#d8c3a5] bg-[#3b2618] p-4">
            <canvas
              ref={bannerCanvasRef}
              aria-label="Village Quest Corkboard Pixel Art Panel"
              className="pixelated max-h-[150px] w-auto object-contain"
            />
          </div>

          <div className="lg:col-span-8 grid grid-cols-2 gap-4 rounded-2xl border border-[#e4e4e0] bg-white p-6 sm:grid-cols-4">
            <div>
              <p className="flex items-center gap-1.5 text-xs text-[#626269]">
                <Coins className="h-3.5 w-3.5 text-[#b45309]" />
                Village Gold
              </p>
              <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-[#161618]">
                {state.gold.toLocaleString()} G
              </p>
            </div>
            <div>
              <p className="flex items-center gap-1.5 text-xs text-[#626269]">
                <Sparkles className="h-3.5 w-3.5 text-[#2563eb]" />
                Hero XP
              </p>
              <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-[#161618]">
                {state.xp.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="flex items-center gap-1.5 text-xs text-[#626269]">
                <Heart className="h-3.5 w-3.5 text-[#be123c]" />
                Bond Hearts
              </p>
              <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-[#161618]">
                +{totalBonds}
              </p>
            </div>
            <div>
              <p className="flex items-center gap-1.5 text-xs text-[#626269]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#15803d]" />
                Completed
              </p>
              <p className="mt-1.5 font-display text-2xl font-bold tabular-nums text-[#161618]">
                {counts.completed}/{state.quests.length}
              </p>
            </div>

            {state.claimedItems.length > 0 && (
              <div className="col-span-2 border-t border-[#efefe9] pt-3 sm:col-span-4">
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#626269]">
                  <Gift className="h-3.5 w-3.5" />
                  Recent Claimed Rewards:{' '}
                  <span className="font-normal text-[#161618]">
                    {state.claimedItems.slice(0, 4).join(' · ')}
                  </span>
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Live Feedback Toast */}
        {toast && (
          <div className="mt-4 flex items-center justify-between rounded-xl border border-[#bfdbfe] bg-[#eff6ff] px-4 py-2.5 text-xs font-medium text-[#1d4ed8]">
            <span>{toast}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="rounded p-0.5 hover:bg-[#dbeafe] cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Create Custom Request Form */}
        {showCreateForm && (
          <form
            onSubmit={handleCreateQuest}
            className="mt-6 rounded-2xl border border-[#d8c3a5] bg-[#fdfaf5] p-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#161618]">Post New Village Request</h3>
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="rounded-md p-1 text-[#626269] hover:bg-[#efe9dd] hover:text-[#161618] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <label className="block sm:col-span-2">
                <span className="text-xs font-medium text-[#52525b]">Quest Title</span>
                <input
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Repair the Eastern Bridge"
                  className="mt-1 w-full rounded-lg border border-[#d4d4cf] bg-white px-3 py-2 text-sm text-[#161618] focus:border-[#161618] focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-[#52525b]">Quest Giver</span>
                <select
                  value={newGiverIdx}
                  onChange={(e) => setNewGiverIdx(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-[#d4d4cf] bg-white px-3 py-2 text-sm text-[#161618] focus:border-[#161618] focus:outline-none"
                >
                  {NPC_DIRECTORY.map((npc, idx) => (
                    <option key={npc.name} value={idx}>
                      {npc.name} ({npc.role})
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-medium text-[#52525b]">Category</span>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as QuestCategory)}
                  className="mt-1 w-full rounded-lg border border-[#d4d4cf] bg-white px-3 py-2 text-sm text-[#161618] focus:border-[#161618] focus:outline-none"
                >
                  {(['Main Story', 'Gather', 'Combat', 'Crafting', 'Romance'] as const).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block sm:col-span-2">
                <span className="text-xs font-medium text-[#52525b]">Description</span>
                <input
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Short villager note describing what is needed"
                  className="mt-1 w-full rounded-lg border border-[#d4d4cf] bg-white px-3 py-2 text-sm text-[#161618] focus:border-[#161618] focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-[#52525b]">Objective Label</span>
                <input
                  value={newObjective}
                  onChange={(e) => setNewObjective(e.target.value)}
                  placeholder="e.g. Gather Planks"
                  className="mt-1 w-full rounded-lg border border-[#d4d4cf] bg-white px-3 py-2 text-sm text-[#161618] focus:border-[#161618] focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-[#52525b]">Target Count</span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={newTarget}
                  onChange={(e) => setNewTarget(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-[#d4d4cf] bg-white px-3 py-2 text-sm text-[#161618] focus:border-[#161618] focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-[#52525b]">Reward Gold</span>
                <input
                  type="number"
                  min={10}
                  step={10}
                  value={newGold}
                  onChange={(e) => setNewGold(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-[#d4d4cf] bg-white px-3 py-2 text-sm text-[#161618] focus:border-[#161618] focus:outline-none"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-xs font-medium text-[#52525b]">Reward Item</span>
                <input
                  value={newItem}
                  onChange={(e) => setNewItem(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#d4d4cf] bg-white px-3 py-2 text-sm text-[#161618] focus:border-[#161618] focus:outline-none"
                />
              </label>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full rounded-lg bg-[#161618] px-4 py-2 text-sm font-medium text-white hover:bg-[#2a2a2e] cursor-pointer"
                >
                  Pin Notice
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Controls Bar: Status Tabs + Category Filter */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex w-fit items-center gap-1 rounded-xl bg-[#edede8] p-1">
            {(
              [
                { id: 'active', label: `Active (${counts.active})` },
                { id: 'available', label: `Available (${counts.available})` },
                { id: 'completed', label: `Completed (${counts.completed})` },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setStatusTab(t.id)}
                className={`whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  statusTab === t.id
                    ? 'bg-white text-[#161618] shadow-sm'
                    : 'text-[#52525b] hover:text-[#161618]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', 'Main Story', 'Gather', 'Combat', 'Crafting', 'Romance'] as const).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    categoryFilter === cat
                      ? 'border-[#161618] bg-[#161618] text-white'
                      : 'border-[#d4d4cf] bg-white text-[#52525b] hover:border-[#161618] hover:text-[#161618]'
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>
        </div>

        {/* Parchment Request Cards Grid */}
        {filteredQuests.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-[#d4d4cf] bg-white px-6 py-12 text-center">
            <ClipboardList className="mx-auto h-6 w-6 text-[#71717a]" />
            <p className="mt-2 text-sm font-medium text-[#161618]">No quests in this view</p>
            <p className="mt-1 text-xs text-[#626269]">
              Switch tabs, clear the category filter, or post a new village request.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredQuests.map((q) => {
              const pct = Math.round((q.progress / q.target) * 100);
              const readyToClaim = q.status === 'active' && q.progress >= q.target;

              return (
                <article
                  key={q.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#e3d7c3] bg-[#fdfaf5] p-5 shadow-[0_1px_2px_rgba(22,22,24,0.03)]"
                >
                  <div>
                    {/* Quest Giver Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-[#d8c3a5] bg-[#f43f5e]/15">
                          <img
                            src={q.portraitSrc}
                            alt={q.giver}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover object-top"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[#161618]">{q.giver}</p>
                          <p className="truncate text-[11px] text-[#626269]">{q.giverRole}</p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-md border border-[#d8c3a5] bg-white px-2 py-0.5 text-[11px] font-medium text-[#52525b]">
                        {q.category}
                      </span>
                    </div>

                    {/* Title & Description */}
                    <h3 className="mt-4 text-base font-semibold tracking-tight text-[#161618]">
                      {q.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#52525b]">{q.description}</p>

                    {/* Progress Meter */}
                    <div className="mt-4">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-medium text-[#52525b]">{q.objectiveLabel}</span>
                        <span className="font-semibold tabular-nums text-[#161618]">
                          {q.progress}/{q.target}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#e9dfd0]">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            q.status === 'completed' || readyToClaim
                              ? 'bg-[#15803d]'
                              : 'bg-[#2563eb]'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    {/* Rewards Strip */}
                    <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#e9dfd0] pt-3 text-[11px] text-[#52525b]">
                      <span className="font-semibold text-[#92400e]">{q.rewardGold} G</span>
                      <span>+{q.rewardXp} XP</span>
                      <span>+{q.bondBonus} ♥</span>
                      <span className="inline-flex items-center gap-1 text-[#161618]">
                        <ScrollText className="h-3 w-3 text-[#71717a]" />
                        {q.rewardItem}
                      </span>
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="mt-4 flex items-center justify-between gap-2 pt-2">
                    {q.status === 'available' && (
                      <>
                        <button
                          type="button"
                          onClick={() => acceptQuest(q.id)}
                          className="flex-1 rounded-lg bg-[#161618] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-[#2a2a2e] cursor-pointer"
                        >
                          Accept Request
                        </button>
                        {q.isCustom && (
                          <button
                            type="button"
                            onClick={() => deleteCustomQuest(q.id)}
                            aria-label="Delete custom quest"
                            className="rounded-lg border border-[#d4d4cf] bg-white p-2 text-[#71717a] hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </>
                    )}

                    {q.status === 'active' && (
                      <>
                        {readyToClaim ? (
                          <button
                            type="button"
                            onClick={() => claimReward(q.id)}
                            className="flex-1 rounded-lg bg-[#15803d] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-[#166534] cursor-pointer"
                          >
                            Claim Reward
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => incrementProgress(q.id)}
                            className="flex-1 rounded-lg bg-[#2563eb] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1d4ed8] cursor-pointer"
                          >
                            Log Progress (+1)
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => abandonQuest(q.id)}
                          className="rounded-lg border border-[#d4d4cf] bg-white px-3 py-2 text-xs font-medium text-[#52525b] hover:border-[#161618] hover:text-[#161618] cursor-pointer"
                        >
                          Abandon
                        </button>
                      </>
                    )}

                    {q.status === 'completed' && (
                      <div className="flex w-full items-center justify-between text-xs font-medium text-[#15803d]">
                        <span className="inline-flex items-center gap-1.5">
                          <CheckCircle2 className="h-4 w-4" />
                          Reward Claimed
                        </span>
                        {q.isCustom && (
                          <button
                            type="button"
                            onClick={() => deleteCustomQuest(q.id)}
                            aria-label="Remove completed custom quest"
                            className="text-[#71717a] hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
