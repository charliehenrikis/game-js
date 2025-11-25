import Platform from './Platform.js';
import Enemy from './Enemy.js';
import Coin from './Coin.js';
import BackgroundElement from './BackgroundElement.js';
import PowerUp from './PowerUp.js';
import Checkpoint from './Checkpoint.js';
import { CONFIG } from './config.js';

export default class LevelManager {
    constructor(resourceManager, canvas) {
        this.resources = resourceManager;
        this.canvas = canvas;
    }

    generateLevel() {
        const platforms = [];
        const enemies = [];
        const coins = [];
        const backgroundElements = [];
        const powerUps = [];
        const checkpoints = [];
        const holes = [];

        const scaleFactor = 1.5;

        // Elementos de fundo - nuvens
        backgroundElements.push(
            new BackgroundElement(100, 50, 100, 50, 'cloud1', 0.1, this.resources, this.canvas),
            new BackgroundElement(400, 30, 120, 60, 'cloud2', 0.05, this.resources, this.canvas),
            new BackgroundElement(700, 70, 90, 40, 'cloud1', 0.08, this.resources, this.canvas),
            new BackgroundElement(1000, 40, 110, 55, 'cloud2', 0.07, this.resources, this.canvas),
            new BackgroundElement(1300, 60, 95, 45, 'cloud1', 0.09, this.resources, this.canvas),
            new BackgroundElement(1600, 35, 115, 58, 'cloud2', 0.06, this.resources, this.canvas),
            new BackgroundElement(1900, 65, 105, 52, 'cloud1', 0.08, this.resources, this.canvas),
            new BackgroundElement(2200, 45, 100, 50, 'cloud2', 0.07, this.resources, this.canvas),
            new BackgroundElement(2500, 55, 110, 45, 'cloud1', 0.09, this.resources, this.canvas),
            new BackgroundElement(2800, 40, 95, 55, 'cloud2', 0.06, this.resources, this.canvas),
            new BackgroundElement(3100, 60, 115, 50, 'cloud1', 0.08, this.resources, this.canvas),
            new BackgroundElement(3400, 50, 105, 60, 'cloud2', 0.07, this.resources, this.canvas),
            new BackgroundElement(3700, 45, 100, 45, 'cloud1', 0.09, this.resources, this.canvas),
            new BackgroundElement(4000, 55, 110, 50, 'cloud2', 0.06, this.resources, this.canvas)
        );

        // Árvores de fundo
        backgroundElements.push(
            new BackgroundElement(200, CONFIG.GROUND_HEIGHT - 120, 150, 120, 'tree', 0.2, this.resources, this.canvas),
            new BackgroundElement(600, CONFIG.GROUND_HEIGHT - 100, 130, 100, 'tree', 0.2, this.resources, this.canvas),
            new BackgroundElement(1000, CONFIG.GROUND_HEIGHT - 110, 140, 110, 'tree', 0.2, this.resources, this.canvas),
            new BackgroundElement(1400, CONFIG.GROUND_HEIGHT - 130, 160, 130, 'tree', 0.2, this.resources, this.canvas),
            new BackgroundElement(1800, CONFIG.GROUND_HEIGHT - 120, 150, 120, 'tree', 0.2, this.resources, this.canvas),
            new BackgroundElement(2200, CONFIG.GROUND_HEIGHT - 100, 130, 100, 'tree', 0.2, this.resources, this.canvas),
            new BackgroundElement(2600, CONFIG.GROUND_HEIGHT - 110, 140, 110, 'tree', 0.2, this.resources, this.canvas),
            new BackgroundElement(3000, CONFIG.GROUND_HEIGHT - 120, 150, 120, 'tree', 0.2, this.resources, this.canvas),
            new BackgroundElement(3400, CONFIG.GROUND_HEIGHT - 100, 130, 100, 'tree', 0.2, this.resources, this.canvas),
            new BackgroundElement(3800, CONFIG.GROUND_HEIGHT - 110, 140, 110, 'tree', 0.2, this.resources, this.canvas)
        );

        // SEÇÃO 1: Início da fase - plataformas básicas
        platforms.push(
            new Platform(300, 400, 200, false, false, 0, 0, this.resources),
            new Platform(600, 350, 150, false, false, 0, 0, this.resources),
            new Platform(850, 300, 180, false, false, 0, 0, this.resources)
        );

        // Inimigos da seção 1
        enemies.push(
            new Enemy(350, 340, 100, 'enemy1', this.resources),
            new Enemy(700, CONFIG.GROUND_HEIGHT - 60, 120, 'enemy2', this.resources)
        );

        // Moedas da seção 1
        coins.push(
            new Coin(350, 350, this.resources),
            new Coin(650, 300, this.resources),
            new Coin(900, 250, this.resources)
        );

        // SEÇÃO 2: Plataformas móveis e primeiro buraco
        holes.push({ x: 1200, width: 200 });

        // Plataforma móvel horizontal sobre o buraco
        const movingPlatform1 = new Platform(1150, 350, 150, true, false, 100, 1, this.resources);
        platforms.push(movingPlatform1);

        // Plataforma móvel vertical
        const movingPlatform2 = new Platform(1450, 300, 120, false, true, 80, 0.8, this.resources);
        platforms.push(movingPlatform2);

        // Plataforma estática após o buraco
        platforms.push(new Platform(1650, 350, 180, false, false, 0, 0, this.resources));

        // Inimigo na plataforma móvel horizontal
        const platformEnemy = new Enemy(1200, movingPlatform1.y - 60, 50, 'enemy1', this.resources);
        platformEnemy.onPlatform = movingPlatform1;
        platformEnemy.platformOffsetX = 50; // Posição inicial relativa à plataforma
        platformEnemy.initialPlatformX = movingPlatform1.x;
        enemies.push(platformEnemy);

        // Inimigo na plataforma móvel vertical
        const platformEnemy2 = new Enemy(1450, movingPlatform2.y - 60, 40, 'enemy2', this.resources);
        platformEnemy2.onPlatform = movingPlatform2;
        platformEnemy2.platformOffsetX = 30;
        platformEnemy2.initialPlatformX = movingPlatform2.x;
        enemies.push(platformEnemy2);

        // Moedas da seção 2
        coins.push(
            new Coin(1200, 300, this.resources),
            new Coin(1450, 250, this.resources),
            new Coin(1700, 300, this.resources)
        );

        // SEÇÃO 3: Segundo buraco e plataformas em escada com power-up de velocidade
        holes.push({ x: 1900, width: 180 });

        // Adicionar plataforma móvel vertical antes da escada
        const elevatorPlatform = new Platform(2000, 400, 120, false, true, 100, 0.7, this.resources);
        platforms.push(elevatorPlatform);

        // Power-up de velocidade após o segundo buraco
        powerUps.push(new PowerUp(2000, 340, 'speed', this.resources)); // Posicionado na plataforma móvel

        // Plataformas em escada ajustadas
        platforms.push(
            new Platform(2150, 320, 150, false, false, 0, 0, this.resources),
            new Platform(2350, 270, 120, false, false, 0, 0, this.resources),
            new Platform(2550, 220, 100, false, false, 0, 0, this.resources)
        );

        // Adicionar inimigo na plataforma elevatória
        const elevatorEnemy = new Enemy(2020, elevatorPlatform.y - 60, 40, 'enemy3', this.resources);
        elevatorEnemy.onPlatform = elevatorPlatform;
        elevatorEnemy.platformOffsetX = 30;
        enemies.push(elevatorEnemy);

        // SEÇÃO 5: Desafio final com power-up de velocidade no chão
        holes.push({ x: 3000, width: 220 });

        // Adicionar power-up de velocidade no chão antes do buraco
        powerUps.push(new PowerUp(2950, CONFIG.GROUND_HEIGHT - 60, 'speed', this.resources));

        // Plataformas finais
        platforms.push(
            new Platform(3300, 270, 150, false, false, 0, 0, this.resources),
            new Platform(3500, 320, 200, false, false, 0, 0, this.resources)
        );

        // Inimigos finais
        enemies.push(
            new Enemy(3350, CONFIG.GROUND_HEIGHT - 60, 70, 'enemy3', this.resources),
            new Enemy(3550, CONFIG.GROUND_HEIGHT - 60, 100, 'enemy1', this.resources)
        );

        // Power-up de invencibilidade antes do final
        powerUps.push(new PowerUp(3400, 220, 'invincibility', this.resources));

        // Moedas finais
        coins.push(
            new Coin(3350, 220, this.resources),
            new Coin(3550, 270, this.resources)
        );

        // Checkpoint final (bandeira)
        checkpoints.push(new Checkpoint(3800, CONFIG.GROUND_HEIGHT - 50));

        return {
            platforms,
            enemies,
            coins,
            backgroundElements,
            powerUps,
            checkpoints,
            holes
        };
    }

    generateLevel2() {
        const platforms = [];
        const enemies = [];
        const coins = [];
        const backgroundElements = [];
        const powerUps = [];
        const checkpoints = [];
        const holes = [];

        // SEÇÃO 1: Desafio de Pulo
        platforms.push(
            new Platform(200, 450, 150, false, false, 0, 0, this.resources),
            new Platform(450, 400, 150, true, false, 50, 0.5, this.resources),
            new Platform(700, 350, 150, false, false, 0, 0, this.resources)
        );
        coins.push(new Coin(250, 400, this.resources), new Coin(500, 350, this.resources), new Coin(750, 300, this.resources));
        enemies.push(new Enemy(750, 290, 50, 'enemy4', this.resources));

        // SEÇÃO 2: Labirinto Vertical
        platforms.push(
            new Platform(900, 450, 100, false, true, 100, 1, this.resources),
            new Platform(1100, 300, 100, false, false, 0, 0, this.resources),
            new Platform(900, 150, 100, false, false, 0, 0, this.resources)
        );
        powerUps.push(new PowerUp(1125, 250, 'jump', this.resources));
        coins.push(new Coin(925, 400, this.resources), new Coin(1125, 250, this.resources), new Coin(925, 100, this.resources));

        // SEÇÃO 3: Corredor de Inimigos
        holes.push({ x: 1300, width: 200 });
        enemies.push(
            new Enemy(1600, CONFIG.GROUND_HEIGHT - 60, 100, 'enemy1', this.resources),
            new Enemy(1800, CONFIG.GROUND_HEIGHT - 60, 100, 'enemy2', this.resources),
            new Enemy(2000, CONFIG.GROUND_HEIGHT - 60, 100, 'enemy3', this.resources)
        );
        powerUps.push(new PowerUp(1550, CONFIG.GROUND_HEIGHT - 120, 'invincibility', this.resources));

        // SEÇÃO 4: Desafio de Tempo
        platforms.push(
            new Platform(2300, 400, 100, false, false, 0, 0, this.resources),
            new Platform(2500, 300, 100, false, false, 0, 0, this.resources),
            new Platform(2700, 200, 100, false, false, 0, 0, this.resources)
        );
        powerUps.push(new PowerUp(2300, 350, 'time', this.resources));
        enemies.push(new Enemy(2500, 240, 50, 'enemy4', this.resources));

        // Checkpoint final
        checkpoints.push(new Checkpoint(3000, CONFIG.GROUND_HEIGHT - 50));

        return {
            platforms,
            enemies,
            coins,
            backgroundElements,
            powerUps,
            checkpoints,
            holes
        };
    }
}
