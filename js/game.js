/**
 * 道御僵尸 3D - 游戏核心逻辑
 * 微信小游戏适配版本
 */

// ==================== 游戏配置 ====================
const CONFIG = {
    TILE_SIZE: 40,
    MAP_WIDTH: 60,
    MAP_HEIGHT: 40,
    FPS: 60,
    RESOURCE_TICK: 1000,
    ZOMBIE_START_WAVE: 5,
};

// ==================== 资源定义 ====================
const RESOURCES = {
    xianghuo: { name: '香火', icon: '🙏', baseCap: 1000 },
    lingshi: { name: '灵石', icon: '💎', baseCap: 500 },
    fuzhi: { name: '符纸', icon: '📜', baseCap: 500 },
    zhusha: { name: '朱砂', icon: '🔴', baseCap: 500 },
    wood: { name: '木材', icon: '🪵', baseCap: 1000 },
    stone: { name: '石材', icon: '🪨', baseCap: 500 },
    daofa: { name: '道法点', icon: '⭐', baseCap: 100 },
};

// ==================== 建筑定义 ====================
const BUILDINGS = {
    daoguan: { name: '道观', icon: '🏛️', type: 'resource', cost: { wood: 100, stone: 50 }, production: { xianghuo: 3, daofa: 0.017 }, hp: 500 },
    minju: { name: '民居', icon: '🏠', type: 'resource', cost: { wood: 50 }, production: { xianghuo: 1 }, hp: 200 },
    lingshi_kuang: { name: '灵石矿', icon: '💎', type: 'resource', cost: { wood: 150, stone: 100 }, production: { lingshi: 0.2 }, hp: 300 },
    fuzhi_fang: { name: '符纸坊', icon: '📜', type: 'resource', cost: { wood: 200, xianghuo: 100 }, production: { fuzhi: 2 }, hp: 250 },
    zhusha_kuang: { name: '朱砂矿', icon: '🔴', type: 'resource', cost: { wood: 150, stone: 100 }, production: { zhusha: 0.33 }, hp: 300 },
    farm: { name: '伐木场', icon: '🪵', type: 'resource', cost: { xianghuo: 50 }, production: { wood: 5 }, hp: 200 },
    quarry: { name: '采石场', icon: '🪨', type: 'resource', cost: { wood: 100, xianghuo: 100 }, production: { stone: 3 }, hp: 250 },
    wood_fence: { name: '木栅栏', icon: '🚧', type: 'defense', cost: { wood: 30 }, hp: 100, defense: true },
    stone_wall: { name: '石墙', icon: '🧱', type: 'defense', cost: { stone: 50 }, hp: 300, defense: true },
    bagua: { name: '八卦阵', icon: '☯️', type: 'defense', cost: { fuzhi: 50, zhusha: 20, lingshi: 10 }, hp: 200, range: 100, damage: 5 },
    taowu_tower: { name: '桃木箭塔', icon: '🏹', type: 'defense', cost: { wood: 100, fuzhi: 20 }, hp: 300, range: 150, damage: 15, attackSpeed: 1000 },
    leifa_tower: { name: '雷法塔', icon: '⚡', type: 'defense', cost: { stone: 200, lingshi: 50, fuzhi: 100 }, hp: 400, range: 120, damage: 50, attackSpeed: 2000 },
    talisman_trap: { name: '符咒陷阱', icon: '💣', type: 'defense', cost: { fuzhi: 30, zhusha: 10 }, hp: 50, damage: 100, trap: true },
    zhaotai: { name: '招贤台', icon: '🚩', type: 'military', cost: { wood: 100, xianghuo: 200 }, hp: 400, trainRate: 1 },
};

// ==================== 道士定义 ====================
const TAOISTS = {
    fulu: { name: '符箓道士', icon: '🧙', cost: { xianghuo: 100, lingshi: 10, fuzhi: 20 }, trainTime: 30, hp: 100, attack: 15, range: 120, attackSpeed: 1500 },
    leifa: { name: '雷法道士', icon: '⚡', cost: { xianghuo: 150, lingshi: 30, fuzhi: 30 }, trainTime: 45, hp: 120, attack: 30, range: 100, attackSpeed: 2000, areaDamage: true },
    jianxiu: { name: '剑修道士', icon: '🗡️', cost: { xianghuo: 120, lingshi: 20, fuzhi: 10 }, trainTime: 40, hp: 150, attack: 25, range: 60, attackSpeed: 1000 },
    danxiu: { name: '丹修道士', icon: '🧪', cost: { xianghuo: 150, lingshi: 40, fuzhi: 20 }, trainTime: 50, hp: 80, attack: 5, range: 80, attackSpeed: 2000, heal: true, healPower: 10 },
};

// ==================== 僵尸定义 ====================
const ZOMBIES = {
    normal: { name: '普通僵尸', hp: 100, attack: 10, speed: 0.5, damage: 5, reward: { xianghuo: 5, daofa: 0.5 }, color: 0x2d5016 },
    fast: { name: '快速僵尸', hp: 80, attack: 8, speed: 1.2, damage: 4, reward: { xianghuo: 6, daofa: 0.5 }, color: 0x3d6026 },
    strong: { name: '强壮僵尸', hp: 200, attack: 15, speed: 0.4, damage: 8, reward: { xianghuo: 10, daofa: 1 }, color: 0x1d4006 },
    bomber: { name: '自爆僵尸', hp: 50, attack: 50, speed: 0.8, damage: 50, explode: true, explodeRange: 60, reward: { xianghuo: 8, daofa: 0.5 }, color: 0x4a7036 },
    iron: { name: '铁甲尸', hp: 500, attack: 25, speed: 0.3, damage: 15, armor: 0.5, reward: { xianghuo: 30, lingshi: 5, daofa: 3 }, color: 0x555555 },
    poison: { name: '毒尸', hp: 300, attack: 15, speed: 0.6, damage: 10, poison: true, reward: { xianghuo: 25, lingshi: 3, daofa: 2 }, color: 0x2d7046 },
    flying: { name: '飞尸', hp: 250, attack: 20, speed: 1.0, damage: 12, fly: true, reward: { xianghuo: 25, lingshi: 5, daofa: 2 }, color: 0x4d4d7d },
    blood: { name: '血尸', hp: 400, attack: 30, speed: 0.5, damage: 15, lifesteal: 0.3, reward: { xianghuo: 30, lingshi: 5, daofa: 3 }, color: 0x7d2d2d },
    zombie_king: { name: '千年尸王', hp: 5000, attack: 50, speed: 0.4, damage: 30, boss: true, reward: { xianghuo: 500, lingshi: 100, daofa: 50 }, color: 0xffd700 },
    hanba: { name: '旱魃', hp: 8000, attack: 80, speed: 0.3, damage: 50, boss: true, burn: true, reward: { xianghuo: 800, lingshi: 200, daofa: 80 }, color: 0xff4400 },
    jiangchen: { name: '将臣', hp: 10000, attack: 100, speed: 0.5, damage: 60, boss: true, lifesteal: 0.5, reward: { xianghuo: 1000, lingshi: 300, daofa: 100 }, color: 0x8b0000 },
};

// ==================== 波次配置 ====================
const WAVES = {
    1: { count: 0, types: [], interval: 0, prepWave: true },
    2: { count: 0, types: [], interval: 0, prepWave: true },
    3: { count: 0, types: [], interval: 0, prepWave: true },
    4: { count: 0, types: [], interval: 0, prepWave: true },
    5: { count: 10, types: ['normal'], interval: 2000 },
    6: { count: 15, types: ['normal'], interval: 1800 },
    7: { count: 20, types: ['normal', 'fast'], interval: 1600 },
    8: { count: 25, types: ['normal', 'fast'], interval: 1500 },
    9: { count: 30, types: ['normal', 'fast', 'strong'], interval: 1400 },
    10: { count: 40, types: ['normal', 'fast', 'strong'], boss: 'zombie_king', interval: 1300 },
    11: { count: 50, types: ['normal', 'fast', 'strong', 'bomber'], interval: 1200 },
    12: { count: 60, types: ['normal', 'fast', 'strong', 'bomber'], interval: 1100 },
    13: { count: 80, types: ['normal', 'fast', 'strong', 'iron'], interval: 1000 },
    14: { count: 100, types: ['normal', 'strong', 'iron', 'poison'], interval: 950 },
    15: { count: 120, types: ['fast', 'strong', 'iron', 'poison'], interval: 900 },
    16: { count: 150, types: ['normal', 'fast', 'strong', 'iron', 'poison', 'flying'], interval: 850 },
    17: { count: 180, types: ['strong', 'iron', 'poison', 'flying'], interval: 800 },
    18: { count: 200, types: ['iron', 'poison', 'flying', 'blood'], interval: 750 },
    19: { count: 250, types: ['poison', 'flying', 'blood'], interval: 700 },
    20: { count: 300, types: ['iron', 'poison', 'flying', 'blood'], boss: 'hanba', interval: 650 },
    21: { count: 300, types: ['iron', 'poison', 'flying', 'blood'], interval: 600 },
    22: { count: 350, types: ['poison', 'flying', 'blood'], interval: 550 },
    23: { count: 400, types: ['flying', 'blood'], interval: 500 },
    24: { count: 450, types: ['iron', 'blood'], interval: 450 },
    25: { count: 500, types: ['iron', 'poison', 'flying', 'blood'], boss: 'jiangchen', interval: 400 },
    26: { count: 500, types: ['iron', 'poison', 'flying', 'blood'], interval: 450 },
    27: { count: 600, types: ['poison', 'flying', 'blood'], interval: 400 },
    28: { count: 700, types: ['flying', 'blood'], interval: 350 },
    29: { count: 800, types: ['iron', 'blood'], interval: 300 },
    30: { count: 1000, types: ['all'], boss: 'jiangchen', interval: 250 },
    31: { count: 800, types: ['iron', 'poison', 'flying', 'blood'], interval: 300 },
    32: { count: 900, types: ['poison', 'flying', 'blood'], interval: 280 },
    33: { count: 1000, types: ['flying', 'blood'], interval: 260 },
    34: { count: 1200, types: ['iron', 'blood'], interval: 240 },
    35: { count: 1400, types: ['iron', 'poison', 'flying', 'blood'], interval: 220 },
    36: { count: 1600, types: ['all'], interval: 200 },
    37: { count: 1800, types: ['all'], interval: 180 },
    38: { count: 2000, types: ['all'], interval: 160 },
    39: { count: 2200, types: ['all'], interval: 140 },
    40: { count: 3000, types: ['all'], bosses: ['zombie_king', 'hanba', 'jiangchen'], interval: 100 },
};

// ==================== 技能树 ====================
const SKILL_TREE = {
    fulu: {
        name: '符箓系',
        icon: '📜',
        skills: [
            { id: 'fulu_1', name: '基础符咒', icon: '📝', maxLevel: 3, cost: [1, 2, 3], effect: '符咒伤害 +10%' },
            { id: 'fulu_2', name: '驱邪符', icon: '✨', maxLevel: 3, cost: [2, 3, 4], effect: '解锁驱邪符' },
            { id: 'fulu_3', name: '五雷符', icon: '⚡', maxLevel: 3, cost: [3, 4, 5], effect: '解锁五雷符' },
            { id: 'fulu_4', name: '万符归宗', icon: '🌟', maxLevel: 1, cost: [10], effect: '终极符咒' },
        ]
    },
    leifa: {
        name: '雷法系',
        icon: '⚡',
        skills: [
            { id: 'leifa_1', name: '掌心雷', icon: '👋', maxLevel: 3, cost: [1, 2, 3], effect: '雷电伤害 +15%' },
            { id: 'leifa_2', name: '引雷术', icon: '🌩️', maxLevel: 3, cost: [2, 3, 4], effect: '解锁引雷术' },
            { id: 'leifa_3', name: '五雷轰顶', icon: '⛈️', maxLevel: 3, cost: [3, 4, 5], effect: '解锁五雷轰顶' },
            { id: 'leifa_4', name: '九天神雷', icon: '🌠', maxLevel: 1, cost: [10], effect: '终极雷法' },
        ]
    },
    jianfa: {
        name: '剑法系',
        icon: '🗡️',
        skills: [
            { id: 'jianfa_1', name: '御剑术', icon: '🗡️', maxLevel: 3, cost: [1, 2, 3], effect: '剑法伤害 +15%' },
            { id: 'jianfa_2', name: '剑罡', icon: '💫', maxLevel: 3, cost: [2, 3, 4], effect: '解锁剑罡' },
            { id: 'jianfa_3', name: '万剑归宗', icon: '⚔️', maxLevel: 3, cost: [3, 4, 5], effect: '解锁万剑归宗' },
            { id: 'jianfa_4', name: '诛仙剑阵', icon: '🌀', maxLevel: 1, cost: [10], effect: '终极剑法' },
        ]
    },
    danfa: {
        name: '丹法系',
        icon: '🧪',
        skills: [
            { id: 'danfa_1', name: '治疗术', icon: '💚', maxLevel: 3, cost: [1, 2, 3], effect: '治疗效果 +20%' },
            { id: 'danfa_2', name: '清心咒', icon: '🕊️', maxLevel: 3, cost: [2, 3, 4], effect: '解锁清心咒' },
            { id: 'danfa_3', name: '金刚咒', icon: '🛡️', maxLevel: 3, cost: [3, 4, 5], effect: '解锁金刚咒' },
            { id: 'danfa_4', name: '九转还魂', icon: '✨', maxLevel: 1, cost: [10], effect: '复活道士' },
        ]
    },
};

// ==================== 游戏主类 ====================
class Game {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        
        this.lastTime = 0;
        this.running = false;
        this.paused = false;
        this.gameSpeed = 1;
        
        this.resetGame();
    }

    init() {
        // 获取 Canvas
        this.canvas = wx.createCanvas();
        this.ctx = this.canvas.getContext('2d');
        
        // 获取系统信息
        const systemInfo = wx.getSystemInfoSync();
        this.canvas.width = systemInfo.windowWidth;
        this.canvas.height = systemInfo.windowHeight;
        
        // 初始化 Three.js 场景
        this.initThreeJS();
        
        // 设置触摸事件
        this.setupTouchEvents();
        
        // 显示开始界面
        this.showStartScreen();
    }

    initThreeJS() {
        if (typeof THREE === 'undefined') {
            console.error('Three.js 未加载');
            return;
        }
        
        // 场景
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a0a);
        this.scene.fog = new THREE.FogExp2(0x0a0a0a, 0.002);
        
        // 相机
        const aspect = this.canvas.width / this.canvas.height;
        this.camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 2000);
        this.camera.position.set(0, 800, 600);
        this.camera.lookAt(0, 0, 0);
        
        // 渲染器
        this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true });
        this.renderer.setSize(this.canvas.width, this.canvas.height);
        this.renderer.shadowMap.enabled = true;
        
        // 灯光
        this.setupLights();
        
        // 地面
        this.createGround();
    }

    setupLights() {
        const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
        this.scene.add(ambientLight);
        
        const moonLight = new THREE.DirectionalLight(0x6688cc, 0.8);
        moonLight.position.set(100, 200, 100);
        moonLight.castShadow = true;
        this.scene.add(moonLight);
        
        const baseLight = new THREE.PointLight(0xffaa00, 1, 300);
        baseLight.position.set(0, 50, 0);
        this.scene.add(baseLight);
        this.baseLight = baseLight;
    }

    createGround() {
        const groundGeometry = new THREE.PlaneGeometry(
            CONFIG.MAP_WIDTH * CONFIG.TILE_SIZE,
            CONFIG.MAP_HEIGHT * CONFIG.TILE_SIZE
        );
        
        const groundMaterial = new THREE.MeshStandardMaterial({
            color: 0x1a1a1a,
            roughness: 0.8,
            metalness: 0.2,
        });
        
        this.ground = new THREE.Mesh(groundGeometry, groundMaterial);
        this.ground.rotation.x = -Math.PI / 2;
        this.ground.receiveShadow = true;
        this.scene.add(this.ground);
        
        const gridHelper = new THREE.GridHelper(
            CONFIG.MAP_WIDTH * CONFIG.TILE_SIZE,
            CONFIG.MAP_WIDTH,
            0x333333,
            0x222222
        );
        this.scene.add(gridHelper);
    }

    setupTouchEvents() {
        wx.onTouchStart((res) => {
            const touch = res.touches[0];
            this.handleTouchStart(touch);
        });
        
        wx.onTouchMove((res) => {
            const touch = res.touches[0];
            this.handleTouchMove(touch);
        });
        
        wx.onTouchEnd((res) => {
            this.handleTouchEnd();
        });
    }

    handleTouchStart(touch) {
        const rect = this.canvas.getBoundingClientRect();
        const x = (touch.clientX - rect.left) / rect.width * this.canvas.width;
        const y = (touch.clientY - rect.top) / rect.height * this.canvas.height;
        
        if (this.startScreen) {
            this.startGame();
            return;
        }
        
        if (this.placementMode && this.selectedBuilding) {
            this.placeBuildingFromTouch(x, y);
        } else {
            this.selectEntityFromTouch(x, y);
        }
    }

    handleTouchMove(touch) {
        // 拖拽相机逻辑
    }

    handleTouchEnd() {
    }

    resetGame() {
        this.wave = 0;
        this.waveInProgress = false;
        this.zombiesSpawned = 0;
        this.zombiesKilled = 0;
        
        this.resources = {
            xianghuo: 500,
            lingshi: 100,
            fuzhi: 50,
            zhusha: 50,
            wood: 300,
            stone: 100,
            daofa: 0,
        };
        
        this.buildings = [];
        this.taoists = [];
        this.zombies = [];
        this.projectiles = [];
        this.particles = [];
        
        this.base = { x: 0, z: 0, hp: 1000, maxHp: 1000 };
        
        this.skills = {};
        Object.values(SKILL_TREE).forEach(tree => {
            tree.skills.forEach(skill => {
                this.skills[skill.id] = { level: 0, unlocked: false };
            });
        });
        
        this.selectedBuilding = null;
        this.placementMode = false;
        this.startScreen = true;
        
        this.stats = { totalKills: 0, totalWaves: 0, playTime: 0 };
    }

    showStartScreen() {
        this.startScreen = true;
        this.renderStartScreen();
    }

    renderStartScreen() {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;
        
        ctx.fillStyle = '#0a0a0a';
        ctx.fillRect(0, 0, w, h);
        
        ctx.fillStyle = '#ffd700';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('道御僵尸 3D', w/2, h/2 - 60);
        
        ctx.fillStyle = '#ffffff';
        ctx.font = '24px Arial';
        ctx.fillText('Taoist vs Zombie 3D', w/2, h/2 - 10);
        
        ctx.fillStyle = '#8b4513';
        ctx.fillRect(w/2 - 100, h/2 + 40, 200, 60);
        
        ctx.fillStyle = '#ffd700';
        ctx.font = 'bold 28px Arial';
        ctx.fillText('开始游戏', w/2, h/2 + 80);
        
        if (this.renderer && this.scene && this.camera) {
            this.renderer.render(this.scene, this.camera);
        }
    }

    startGame() {
        this.startScreen = false;
        this.resetGame();
        this.running = true;
        this.paused = false;
        this.lastTime = Date.now();
        
        this.createBaseBuilding();
        this.gameLoop();
        this.resourceTick();
        this.startWave(1);
        
        this.showToast('游戏开始！利用前 4 夜准备防御！');
    }

    createBaseBuilding() {
        const geometry = new THREE.BoxGeometry(60, 40, 60);
        const material = new THREE.MeshStandardMaterial({
            color: 0x8b4513,
            roughness: 0.7,
            metalness: 0.3,
        });
        
        const building = new THREE.Mesh(geometry, material);
        building.position.set(0, 20, 0);
        building.castShadow = true;
        this.scene.add(building);
        this.baseMesh = building;
        
        const roofGeometry = new THREE.ConeGeometry(45, 30, 4);
        const roofMaterial = new THREE.MeshStandardMaterial({
            color: 0xa0522d,
            roughness: 0.8,
        });
        
        const roof = new THREE.Mesh(roofGeometry, roofMaterial);
        roof.position.set(0, 50, 0);
        roof.rotation.y = Math.PI / 4;
        roof.castShadow = true;
        this.scene.add(roof);
    }

    showToast(message) {
        wx.showToast({
            title: message,
            icon: 'none',
            duration: 2000
        });
    }

    togglePause() {
        this.paused = !this.paused;
        if (!this.paused) {
            this.lastTime = Date.now();
            this.gameLoop();
        }
        this.showToast(this.paused ? '游戏暂停' : '游戏继续');
    }

    startWave(waveNum) {
        this.wave = waveNum;
        const waveConfig = WAVES[waveNum] || WAVES[5];
        
        if (waveConfig.prepWave) {
            this.waveInProgress = false;
            this.showToast(`第 ${waveNum} 夜 - 抓紧时间建设！`);
            
            setTimeout(() => {
                if (this.running && !this.paused) {
                    this.startWave(this.wave + 1);
                }
            }, 30000 / this.gameSpeed);
        } else {
            this.waveInProgress = true;
            this.zombiesSpawned = 0;
            this.currentWaveConfig = waveConfig;
            
            if (waveNum === CONFIG.ZOMBIE_START_WAVE) {
                this.showToast('⚠️ 第一波僵尸来袭！⚠️');
            }
            
            this.showToast(`第 ${waveNum} 夜 - 僵尸来袭！`);
            this.spawnZombieLoop();
        }
    }

    spawnZombieLoop() {
        if (!this.waveInProgress || this.paused) {
            if (this.waveInProgress && this.zombies.length === 0 && this.zombiesSpawned >= this.currentWaveConfig.count) {
                this.completeWave();
            }
            setTimeout(() => this.spawnZombieLoop(), 100);
            return;
        }
        
        const waveConfig = this.currentWaveConfig;
        
        if (this.zombiesSpawned < waveConfig.count) {
            this.spawnZombie(waveConfig.types);
            this.zombiesSpawned++;
        }
        
        setTimeout(() => this.spawnZombieLoop(), waveConfig.interval / this.gameSpeed);
    }

    spawnZombie(types) {
        const type = types[Math.floor(Math.random() * types.length)];
        const zombieConfig = ZOMBIES[type];
        if (!zombieConfig) return;
        
        const side = Math.floor(Math.random() * 4);
        let x, z;
        const mapHalfWidth = CONFIG.MAP_WIDTH * CONFIG.TILE_SIZE / 2;
        const mapHalfHeight = CONFIG.MAP_HEIGHT * CONFIG.TILE_SIZE / 2;
        
        switch(side) {
            case 0: x = (Math.random() - 0.5) * mapHalfWidth * 2; z = -mapHalfHeight - 50; break;
            case 1: x = mapHalfWidth + 50; z = (Math.random() - 0.5) * mapHalfHeight * 2; break;
            case 2: x = (Math.random() - 0.5) * mapHalfWidth * 2; z = mapHalfHeight + 50; break;
            case 3: x = -mapHalfWidth - 50; z = (Math.random() - 0.5) * mapHalfHeight * 2; break;
        }
        
        const zombieMesh = this.createZombieMesh(zombieConfig);
        zombieMesh.position.set(x, 0, z);
        this.scene.add(zombieMesh);
        
        this.zombies.push({
            ...zombieConfig,
            x, z,
            maxHp: zombieConfig.hp,
            type,
            id: Date.now() + Math.random(),
            mesh: zombieMesh,
            attackCooldown: 0,
        });
    }

    createZombieMesh(config) {
        const group = new THREE.Group();
        
        const bodyGeometry = new THREE.CapsuleGeometry(8, 20, 4, 8);
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: config.color,
            roughness: 0.8,
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.position.y = 15;
        body.castShadow = true;
        group.add(body);
        
        const headGeometry = new THREE.SphereGeometry(7, 8, 8);
        const headMaterial = new THREE.MeshStandardMaterial({
            color: config.color,
            roughness: 0.9,
        });
        const head = new THREE.Mesh(headGeometry, headMaterial);
        head.position.y = 30;
        head.castShadow = true;
        group.add(head);
        
        if (config.boss) {
            const ringGeometry = new THREE.TorusGeometry(15, 2, 8, 32);
            const ringMaterial = new THREE.MeshBasicMaterial({
                color: 0xffd700,
                transparent: true,
                opacity: 0.5,
            });
            const ring = new THREE.Mesh(ringGeometry, ringMaterial);
            ring.rotation.x = Math.PI / 2;
            ring.position.y = 5;
            group.add(ring);
        }
        
        return group;
    }

    completeWave() {
        this.waveInProgress = false;
        this.stats.totalWaves++;
        
        this.resources.xianghuo += 100 * this.wave;
        this.resources.lingshi += 20 * this.wave;
        this.resources.daofa += 5 * this.wave;
        
        this.showToast(`第 ${this.wave} 夜防守成功！`);
        
        if (this.wave >= 40) {
            this.victory();
            return;
        }
        
        setTimeout(() => {
            this.startWave(this.wave + 1);
        }, 15000 / this.gameSpeed);
    }

    victory() {
        this.running = false;
        this.paused = true;
        this.showToast('🎉 恭喜通关！');
        this.saveGame();
    }

    gameOver() {
        this.running = false;
        this.paused = true;
        this.showToast(`💀 游戏结束 - 坚持到第 ${this.wave} 夜`);
    }

    resourceTick() {
        setInterval(() => {
            if (this.paused || !this.running) return;
            
            for (let building of this.buildings) {
                const config = BUILDINGS[building.type];
                if (config && config.production) {
                    for (let [res, amount] of Object.entries(config.production)) {
                        this.addResource(res, amount * building.level);
                    }
                }
            }
        }, CONFIG.RESOURCE_TICK / this.gameSpeed);
    }

    addResource(type, amount) {
        const cap = RESOURCES[type]?.baseCap || 1000;
        this.resources[type] = Math.min(this.resources[type] + amount, cap);
    }

    spendResource(cost) {
        for (let [res, amount] of Object.entries(cost)) {
            if (this.resources[res] < amount) return false;
        }
        for (let [res, amount] of Object.entries(cost)) {
            this.resources[res] -= amount;
        }
        return true;
    }

    gameLoop() {
        if (!this.running || this.paused) return;
        
        const deltaTime = (Date.now() - this.lastTime) * this.gameSpeed;
        this.lastTime = Date.now();
        
        this.update(deltaTime);
        this.render();
        
        requestAnimationFrame(() => this.gameLoop());
    }

    update(deltaTime) {
        this.updateZombies(deltaTime);
        this.updateTaoists(deltaTime);
        
        if (this.base.hp <= 0) {
            this.gameOver();
        }
    }

    updateZombies(deltaTime) {
        for (let i = this.zombies.length - 1; i >= 0; i--) {
            const zombie = this.zombies[i];
            
            const dx = this.base.x - zombie.x;
            const dz = this.base.z - zombie.z;
            const dist = Math.sqrt(dx * dx + dz * dz);
            
            const angle = Math.atan2(dz, dx);
            zombie.x += Math.cos(angle) * zombie.speed * (deltaTime / 16);
            zombie.z += Math.sin(angle) * zombie.speed * (deltaTime / 16);
            
            if (zombie.mesh) {
                zombie.mesh.position.x = zombie.x;
                zombie.mesh.position.z = zombie.z;
            }
            
            if (dist < 50) {
                if (!zombie.attackCooldown || zombie.attackCooldown <= 0) {
                    this.base.hp -= zombie.damage;
                    zombie.attackCooldown = 1000;
                }
            }
            
            if (zombie.attackCooldown > 0) {
                zombie.attackCooldown -= deltaTime;
            }
            
            if (zombie.hp <= 0) {
                this.killZombie(zombie, i);
            }
        }
    }

    killZombie(zombie, index) {
        this.zombies.splice(index, 1);
        
        if (zombie.mesh) {
            this.scene.remove(zombie.mesh);
        }
        
        this.stats.totalKills++;
        
        if (zombie.reward) {
            for (let [res, amount] of Object.entries(zombie.reward)) {
                this.addResource(res, amount);
            }
        }
    }

    updateTaoists(deltaTime) {
        for (let taoist of this.taoists) {
            if (!taoist.target || taoist.target.hp <= 0) {
                taoist.target = this.findNearestZombie(taoist);
            }
            
            if (taoist.target) {
                const dx = taoist.target.x - taoist.x;
                const dz = taoist.target.z - taoist.z;
                const dist = Math.sqrt(dx * dx + dz * dz);
                
                if (dist <= taoist.range) {
                    if (taoist.attackCooldown <= 0) {
                        taoist.target.hp -= taoist.attack;
                        taoist.attackCooldown = taoist.attackSpeed;
                    }
                }
            }
            
            if (taoist.attackCooldown > 0) {
                taoist.attackCooldown -= deltaTime;
            }
        }
    }

    findNearestZombie(entity) {
        let nearest = null;
        let minDist = Infinity;
        
        for (let zombie of this.zombies) {
            const dx = zombie.x - entity.x;
            const dz = zombie.z - entity.z;
            const dist = Math.sqrt(dx * dx + dz * dz);
            if (dist < minDist) {
                minDist = dist;
                nearest = zombie;
            }
        }
        
        return nearest;
    }

    render() {
        if (this.renderer && this.scene && this.camera) {
            this.renderer.render(this.scene, this.camera);
        }
    }

    selectEntityFromTouch(x, y) {
        // 简化的选择逻辑
    }

    placeBuildingFromTouch(x, y) {
        // 简化的放置逻辑
    }

    saveGame() {
        const saveData = {
            wave: this.wave,
            resources: this.resources,
            buildings: this.buildings.map(b => ({ type: b.type, x: b.x, z: b.z, level: b.level })),
            skills: this.skills,
            stats: this.stats,
            timestamp: Date.now(),
        };
        wx.setStorageSync('taoistZombieSave', JSON.stringify(saveData));
    }

    loadGame() {
        try {
            const saveData = wx.getStorageSync('taoistZombieSave');
            if (saveData) {
                const data = JSON.parse(saveData);
                this.wave = data.wave;
                this.resources = data.resources;
                this.skills = data.skills;
                this.stats = data.stats;
                this.showToast('游戏已加载！');
            }
        } catch (e) {
            console.error('加载存档失败:', e);
        }
    }
}

export default Game;
