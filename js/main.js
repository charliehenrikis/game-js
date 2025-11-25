// Obtém o elemento canvas do HTML e seu contexto de desenho 2D
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Define as dimensões do canvas para 800x600 pixels
canvas.width = 800;
canvas.height = 600;

import { CONFIG } from './config.js';

CONFIG.GROUND_HEIGHT = canvas.height - 100;

import ResourceManager from './ResourceManager.js';


import SpriteAnimation from './SpriteAnimation.js';
import Sprite from './Sprite.js';
import Player from './Player.js';
import Platform from './Platform.js';
import Enemy from './Enemy.js';
import Coin from './Coin.js';
import BackgroundElement from './BackgroundElement.js';
import Checkpoint from './Checkpoint.js';
import PowerUp from './PowerUp.js';
import CollisionManager from './CollisionManager.js';
import InputManager from './InputManager.js';
import LevelManager from './LevelManager.js';

// Classe principal do jogo
class Game {
    constructor() {
        this.resourceManager = new ResourceManager();
        this.inputManager = new InputManager();
        this.levelManager = null;

        this.player = null;
        this.platforms = [];
        this.enemies = [];
        this.coins = [];
        this.backgroundElements = [];
        this.powerUps = [];
        this.checkpoints = [];
        this.holes = [];
        this.camera = { x: 0, y: 0 };

        this.score = 0;
        this.gameOver = false;
        this.paused = false;
        this.loading = false;
        this.powerUpActive = null;
        this.powerUpTimer = 0;
        this.deathByHole = false;

        this.lastTime = 0;
        this.accumulatedTime = 0;
        this.timeStep = 1000 / 60; // 60 FPS

        // Adicionar evento para reiniciar o jogo
        window.addEventListener('keydown', (e) => {
            if (this.gameOver && (e.key === 'r' || e.key === 'R')) {
                this.reset();
            }

            if (e.key === 'p' || e.key === 'P') {
                this.togglePause();
            }
        });

        // Adicionar tratamento de erro para recursos não carregados
        this.resourceLoadingErrors = false;

        // Adicionar cache para elementos fora da tela
        this.offscreenEntities = new Set();

        // Adicionar variável para rastrear o estado original do contexto
        this.originalCtxSettings = {
            fillStyle: '#000000',
            strokeStyle: '#000000',
            lineWidth: 1,
            shadowColor: 'rgba(0, 0, 0, 0)',
            shadowBlur: 0
        };

        // Novas propriedades para a tela inicial
    }

    async init() {
        // Modificar inicialização para carregar direto
        this.loading = true;
        await this.loadGameResources(); // Carregar recursos imediatamente
        this.startGameLoop();
    }

    reset() {
        this.player = new Player(100, 300, this.resourceManager);

        // Gerar nível único
        const levelData = this.levelManager.generateLevel();
        this.platforms = levelData.platforms;
        this.enemies = levelData.enemies;
        this.coins = levelData.coins;
        this.backgroundElements = levelData.backgroundElements;
        this.powerUps = levelData.powerUps;
        this.checkpoints = levelData.checkpoints;
        this.holes = levelData.holes; // Inicializar buracos

        this.score = 0;
        this.gameOver = false;
        this.victory = false; // Inicializar victory como false
        this.powerUpActive = null;
        this.powerUpTimer = 0;
        this.camera = { x: 0, y: 0 };
        this.deathByHole = false;

        // Resetar configurações do contexto gráfico
        ctx.fillStyle = this.originalCtxSettings.fillStyle;
        ctx.strokeStyle = this.originalCtxSettings.strokeStyle;
        ctx.lineWidth = this.originalCtxSettings.lineWidth;
        ctx.shadowColor = this.originalCtxSettings.shadowColor;
        ctx.shadowBlur = this.originalCtxSettings.shadowBlur;
    }

    gameComplete() {
        // Mostrar tela de vitória
        this.gameOver = true;
        this.victory = true;
    }

    togglePause() {
        this.paused = !this.paused;
    }

    renderLoadingScreen() {
        const renderLoading = () => {
            if (this.loading) {
                const progress = this.resourceManager.getLoadingProgress();

                // Limpar canvas
                ctx.fillStyle = '#222';
                ctx.fillRect(0, 0, canvas.width, canvas.height);

                // Desenhar texto
                ctx.fillStyle = 'white';
                ctx.font = '24px Arial';
                ctx.textAlign = 'center';
                ctx.fillText('Carregando...', canvas.width / 2, canvas.height / 2 - 50);

                // Desenhar barra de progresso
                const barWidth = canvas.width * 0.6;
                const barHeight = 20;
                const barX = (canvas.width - barWidth) / 2;
                const barY = canvas.height / 2;

                // Borda da barra
                ctx.strokeStyle = 'white';
                ctx.strokeRect(barX, barY, barWidth, barHeight);

                // Preenchimento da barra
                ctx.fillStyle = '#4CAF50';
                ctx.fillRect(barX, barY, barWidth * progress, barHeight);

                requestAnimationFrame(renderLoading);
            }
        };

        renderLoading();
    }

    startGameLoop() {
        const gameLoop = (currentTime) => {
            if (this.lastTime === 0) {
                this.lastTime = currentTime;
            }

            const deltaTime = currentTime - this.lastTime;
            this.accumulatedTime += deltaTime;

            while (this.accumulatedTime >= this.timeStep) {
                if (!this.titleScreen && !this.loading) {
                    this.update(this.timeStep);
                }
                this.accumulatedTime -= this.timeStep;
            }

            this.render();
            this.lastTime = currentTime;

            requestAnimationFrame(gameLoop);
        };

        requestAnimationFrame(gameLoop);
    }

    update(deltaTime) {
        if (this.gameOver || this.paused) return;

        // Verificar colisão com buracos
        this.holes.forEach(hole => {
            const playerCenterX = this.player.x + this.player.width/2;

            if (playerCenterX > hole.x &&
                playerCenterX < hole.x + hole.width &&
                this.player.y + this.player.height >= CONFIG.GROUND_HEIGHT - 5 &&
                !this.player.isFallingIntoHole) {

                // Centralizar o jogador no buraco
                const holeCenterX = hole.x + hole.width/2;
                this.player.x = holeCenterX - this.player.width/2;
                this.player.isFallingIntoHole = true;
                this.player.velocityY = -5;
                this.player.velocityX = 0;

                setTimeout(() => {
                    this.deathByHole = true;
                    this.gameOver = true;
                }, 1500);
            }
        });

        // Verificar se o jogador chegou na bandeira
        if (this.player.x >= 3800) {
            this.gameComplete();
            return;
        }

        // Atualizar apenas entidades visíveis na tela
        const screenLeft = this.camera.x;
        const screenRight = this.camera.x + canvas.width;

        this.offscreenEntities.clear();

        [...this.enemies, ...this.platforms, ...this.coins].forEach(entity => {
            if (entity.x + entity.width < screenLeft || entity.x > screenRight) {
                this.offscreenEntities.add(entity);
            } else {
                entity.update(deltaTime);
            }
        });

        // Atualizar power-up ativo
        if (this.powerUpActive) {
            this.powerUpTimer -= deltaTime;
            if (this.powerUpTimer <= 0) {
                // Restaurar valores normais quando o power-up terminar
                if (this.powerUpActive === 'speed') {
                    CONFIG.PLAYER_SPEED = 5;  // Valor original
                } else if (this.powerUpActive === 'jump') {
                    CONFIG.JUMP_FORCE = -12;  // Valor original
                }

                // Restaurar as imagens originais do jogador
                if (this.player.originalImages) {
                    this.player.animations.idle.frames = [this.player.originalImages.idle];
                    this.player.animations.walking.frames = this.player.originalImages.walking;
                    this.player.animations.jumping.frames = [this.player.originalImages.jumping];

                    // Reiniciar a animação atual para mostrar a imagem original imediatamente
                    const currentState = this.player.state;
                    this.player.animations[currentState].stop();
                    this.player.animations[currentState].start();

                    this.player.originalImages = null;
                }

                // Remover efeito visual
                this.player.powerUpColor = null;

                this.powerUpActive = null;
            }
        }

        // Controles do jogador - apenas teclado
        if (this.inputManager.isKeyDown('ArrowLeft')) {
            this.player.velocityX = -CONFIG.PLAYER_SPEED;
            this.player.direction = -1;
        } else if (this.inputManager.isKeyDown('ArrowRight')) {
            this.player.velocityX = CONFIG.PLAYER_SPEED;
            this.player.direction = 1;
        } else {
            this.player.velocityX = 0;
        }

        // Pular com a barra de espaço ou seta para cima
        if ((this.inputManager.isKeyDown(' ') || this.inputManager.isKeyDown('ArrowUp')) && !this.player.isJumping) {
            this.player.jump();
        }

        // Atualizar entidades
        this.player.update(deltaTime);
        this.platforms.forEach(platform => platform.update());
        this.enemies.forEach(enemy => enemy.update());
        this.coins.forEach(coin => coin.update());
        this.backgroundElements.forEach(bg => bg.update(this.player.velocityX));
        this.powerUps.forEach(powerUp => powerUp.update());

        // Verificar colisões
        this.checkCollisions();

        // Atualizar câmera
        this.updateCamera();
    }

    checkCollisions() {
        // Colisão com plataformas
        this.platforms.forEach(platform => {
            const playerBounds = this.player.getBounds();
            const platformBounds = platform.getBounds();

            if (CollisionManager.checkCollision(this.player, platform)) {
                // Calcular sobreposição em cada direção
                const overlapLeft = playerBounds.right - platformBounds.left;
                const overlapRight = platformBounds.right - playerBounds.left;
                const overlapTop = playerBounds.bottom - platformBounds.top;
                const overlapBottom = platformBounds.bottom - playerBounds.top;

                // Encontrar a menor sobreposição
                const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

                // Resolver colisão baseado na menor sobreposição
                if (minOverlap === overlapTop && this.player.velocityY >= 0) {
                    // Colisão por cima
                    this.player.y = platformBounds.top - this.player.height;
                    this.player.velocityY = 0;
                    this.player.isJumping = false;

                    // Mover com a plataforma
                    if (platform.moveHorizontal) {
                        this.player.x += platform.speed * platform.direction;
                    }
                    if (platform.moveVertical) {
                        this.player.y += platform.speed * platform.direction;
                    }
                } else if (minOverlap === overlapBottom && this.player.velocityY < 0) {
                    // Colisão por baixo
                    this.player.y = platformBounds.bottom;
                    this.player.velocityY = 0;
                } else if (minOverlap === overlapLeft && this.player.velocityX > 0) {
                    // Colisão pela esquerda
                    this.player.x = platformBounds.left - this.player.width;
                    this.player.velocityX = 0;
                } else if (minOverlap === overlapRight && this.player.velocityX < 0) {
                    // Colisão pela direita
                    this.player.x = platformBounds.right;
                    this.player.velocityX = 0;
                }
            }
        });

        // Colisão com inimigos
        this.enemies.forEach(enemy => {
            if (enemy.active && CollisionManager.checkCollision(this.player, enemy)) {
                const playerBounds = this.player.getBounds();
                const enemyBounds = enemy.getBounds();

                // Aumentar a margem para detecção de pulo na cabeça
                const headStompMargin = 15; // Aumentei de 5 para 15 pixels
                const minHorizontalOverlap = 10; // Mínimo de sobreposição horizontal requerida

                // Verificar se é um pulo na cabeça com margem maior
                const isHeadStomp =
                    playerBounds.bottom <= enemyBounds.top + headStompMargin &&
                    this.player.velocityY >= 0 &&  // Qualquer movimento para baixo
                    (playerBounds.right - enemyBounds.left) > minHorizontalOverlap &&
                    (enemyBounds.right - playerBounds.left) > minHorizontalOverlap;

                if (isHeadStomp) {
                    // Jogador pula no inimigo
                    enemy.active = false;
                    this.player.velocityY = CONFIG.JUMP_FORCE * 0.6; // Reduzi o impulso
                    this.score += CONFIG.ENEMY_DEFEAT_VALUE;
                    // Ajuste mais suave da posição
                    this.player.y = enemyBounds.top - this.player.height + 2;
                } else if (!this.player.invulnerable) {
                    // Reduzir força do empurrão
                    const pushBackForce = 10;
                    if (this.player.x < enemy.x) {
                        this.player.x -= pushBackForce;
                        this.player.velocityX = -pushBackForce;
                    } else {
                        this.player.x += pushBackForce;
                        this.player.velocityX = pushBackForce;
                    }

                    if (this.player.loseLife()) {
                        this.gameOver = true;
                        this.victory = false;
                    }
                }
            }
        });

        // Colisão com moedas
        this.coins.forEach(coin => {
            if (coin.active && CollisionManager.checkCollision(this.player, coin)) {
                coin.active = false;
                this.score += CONFIG.COIN_VALUE;
            }
        });

        // Colisão com power-ups
        this.powerUps.forEach(powerUp => {
            if (powerUp.active && CollisionManager.checkCollision(this.player, powerUp)) {
                this.activatePowerUp(powerUp);
                powerUp.active = false;
            }
        });

        // Colisão com checkpoints
        this.checkpoints.forEach(checkpoint => {
            if (!checkpoint.activated && CollisionManager.checkCollision(this.player, checkpoint)) {
                checkpoint.activate();
                this.gameComplete(); // Completar o jogo ao atingir o checkpoint
            }
        });
    }

    activatePowerUp(powerUp) {
        this.powerUpActive = powerUp.type;
        this.powerUpTimer = 5000; // 5 segundos

        // Guardar as imagens originais do jogador
        this.player.originalImages = {
            idle: this.player.animations.idle.frames[0],
            walking: [...this.player.animations.walking.frames],
            jumping: this.player.animations.jumping.frames[0]
        };

        switch (powerUp.type) {
            case 'speed':
                CONFIG.PLAYER_SPEED = 7.5;  // 1.5x velocidade normal

                // Usar a nova imagem para o power-up de velocidade
                const speedImage = 'player_speed';
                this.player.animations.idle.frames = [speedImage];
                this.player.animations.walking.frames = [speedImage];
                this.player.animations.jumping.frames = [speedImage];

                // Adicionar efeito visual - brilho vermelho
                this.player.powerUpColor = 'red';
                break;

            case 'jump':
                CONFIG.JUMP_FORCE = -15.6;  // 1.3x força de pulo normal

                // Usar a nova imagem para o power-up de pulo
                const jumpImage = 'player_jump_power';
                this.player.animations.idle.frames = [jumpImage];
                this.player.animations.walking.frames = [jumpImage];
                this.player.animations.jumping.frames = [jumpImage];

                // Adicionar efeito visual - brilho verde
                this.player.powerUpColor = 'lime';
                break;

            case 'invincibility':
                this.player.makeInvulnerable(5000);

                // Usar a nova imagem para o power-up de invencibilidade
                const invincibleImage = 'player_invincible';
                this.player.animations.idle.frames = [invincibleImage];
                this.player.animations.walking.frames = [invincibleImage];
                this.player.animations.jumping.frames = [invincibleImage];

                // Adicionar efeito visual - brilho dourado
                this.player.powerUpColor = 'gold';
                break;
        }

        // Reiniciar a animação atual para mostrar a nova imagem imediatamente
        const currentState = this.player.state;
        this.player.animations[currentState].stop();
        this.player.animations[currentState].start();
    }

    updateCamera() {
        // Seguir o jogador horizontalmente com suavização
        const targetX = Math.max(0, this.player.x - canvas.width / 3);
        this.camera.x += (targetX - this.camera.x) * 0.1;

        // Não limitar a câmera para permitir avançar indefinidamente
    }

    render() {
        // Remover verificação de titleScreen
        if(this.loading) {
            this.renderLoadingScreen();
            return;
        }

        // Limpar o canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Desenhar fundo
        const backgroundImage = this.resourceManager.getImage('background');
        if (backgroundImage) {
            // Paralaxe simples para o fundo
            const bgOffset = this.camera.x * 0.3;
            ctx.drawImage(backgroundImage, -bgOffset, 0, canvas.width, canvas.height);
        } else {
            // Fallback para um gradiente simples
            const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
            gradient.addColorStop(0, '#87CEEB');
            gradient.addColorStop(1, '#E0F7FA');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        // Salvar o contexto antes de aplicar a transformação da câmera
        ctx.save();

        // Aplicar transformação da câmera
        ctx.translate(-this.camera.x, 0);

        // Desenhar elementos de fundo
        this.backgroundElements.forEach(bg => bg.draw(ctx));

        // Desenhar o chão em segmentos, pulando os buracos
        let lastX = 0;
        const groundSegments = [];

        this.holes.forEach(hole => {
            if (lastX < hole.x) {
                groundSegments.push({ x: lastX, width: hole.x - lastX });
            }
            lastX = hole.x + hole.width;
        });

        if (lastX < 5000) {
            groundSegments.push({ x: lastX, width: 5000 - lastX });
        }

        // Desenhar cada segmento de chão
        groundSegments.forEach(segment => {
            // Terra
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(segment.x, CONFIG.GROUND_HEIGHT, segment.width, canvas.height - CONFIG.GROUND_HEIGHT);

            // Grama
            ctx.fillStyle = '#7CFC00';
            ctx.fillRect(segment.x, CONFIG.GROUND_HEIGHT, segment.width, 10);
        });

        // Desenhar buracos com fundo do céu
        this.holes.forEach(hole => {
            if (backgroundImage) {
                const bgOffset = this.camera.x * 0.3;
                ctx.save();
                ctx.beginPath();
                ctx.rect(hole.x, 0, hole.width, canvas.height);
                ctx.clip();
                ctx.drawImage(backgroundImage, -bgOffset, 0, canvas.width, canvas.height);
                ctx.restore();
            } else {
                const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
                gradient.addColorStop(0, '#87CEEB');
                gradient.addColorStop(1, '#E0F7FA');
                ctx.fillStyle = gradient;
                ctx.fillRect(hole.x, 0, hole.width, canvas.height);
            }
        });

        // Desenhar entidades - Alterado a ordem para que os inimigos apareçam em primeiro plano
        [...this.platforms, ...this.coins].forEach(entity => {
            if (!this.offscreenEntities.has(entity)) {
                entity.draw(ctx);
            }
        });
        this.powerUps.forEach(powerUp => powerUp.draw(ctx));
        this.checkpoints.forEach(checkpoint => checkpoint.draw(ctx));
        this.player.draw(ctx);

        // Desenhar inimigos por último para que fiquem em primeiro plano
        this.enemies.forEach(enemy => {
            if (!this.offscreenEntities.has(enemy)) {
                enemy.draw(ctx);
            }
        });

        // Restaurar o contexto
        ctx.restore();

        // Desenhar UI (não afetada pela câmera)
        this.drawUI();

        // Desenhar tela de game over se necessário
        if (this.gameOver) {
            this.drawGameOver();
        }

        // Desenhar tela de pausa se necessário
        if (this.paused) {
            this.drawPauseScreen();
        }
    }
    drawUI() {
        ctx.save(); // Salvar estado do contexto
        const iconSize = '24px';
        const padding = 40;

        // Ícone de pontuação (moeda do Mario)
        ctx.font = `${iconSize} FontAwesome`;
        ctx.fillStyle = '#FFD700'; // Amarelo ouro
        ctx.fillText('\uf005', 20, 40); // Ícone de estrela
        ctx.fillStyle = 'white';
        ctx.font = '20px "Press Start 2P"'; // Fonte pixelada
        ctx.fillText(`${this.score}`, 60, 40);

        // Ícone de vidas (cogumelo)
        ctx.fillStyle = '#FF6B6B'; // Vermelho vivo
        ctx.font = `${iconSize} FontAwesome`;
        ctx.fillText('\uf004', 20, 80); // Ícone de coração
        ctx.fillStyle = 'white';
        ctx.font = '20px "Press Start 2P"';
        ctx.fillText(`x${this.player.lives}`, 60, 80);

        // Power-up ativo com barra de progresso
        if (this.powerUpActive) {
            ctx.fillStyle = '#9370DB'; // Roxo
            ctx.font = `${iconSize} FontAwesome`;
            ctx.fillText('\uf0e7', 20, 120); // Ícone de raio
            ctx.fillStyle = 'white';
            ctx.fillText(`${this.powerUpActive}`, 60, 120);

            // Barra de progresso estilizada
            ctx.fillStyle = '#4B0082';
            ctx.fillRect(20, 130, 200, 10);
            ctx.fillStyle = '#DA70D6';
            ctx.fillRect(20, 130, (this.powerUpTimer / 1000) * 33, 10); // 33px por segundo
        }
        ctx.restore(); // Restaurar estado original
    }

    drawGameOver() {
        ctx.save(); // Salvar estado do contexto
        const time = Date.now() * 0.001; // Tempo para animações

        // Fundo animado com gradiente radial pulsante
        const gradient = ctx.createRadialGradient(
            canvas.width/2, canvas.height/2,
            100 + 50*Math.sin(time*2),
            canvas.width/2, canvas.height/2,
            canvas.width
        );
        gradient.addColorStop(0, 'rgba(0, 0, 0, 0.9)');
        gradient.addColorStop(1, 'rgba(25, 25, 25, 0.9)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Configurações de texto
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Título principal com efeito de arco-íris e contorno duplo
        const titleY = 200 + 10*Math.sin(time*2);
        const gradientText = ctx.createLinearGradient(
            0, titleY - 50, 0, titleY + 50
        );

        let mainMessage, subMessage;
        if (this.victory) {
            mainMessage = 'Vitória!';
            subMessage = 'Você alcançou a bandeira!';
        } else if (this.deathByHole) {
            mainMessage = 'Queda Fatal!';
            subMessage = 'O abismo te engoliu...';
        } else {
            mainMessage = 'Game Over';
            subMessage = 'Tente novamente!';
        }

        ctx.font = '64px "Press Start 2P"';
        ctx.lineWidth = 8;

        // Contorno duplo para melhor contraste
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.strokeText(mainMessage, canvas.width/2, titleY);
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.strokeText(mainMessage, canvas.width/2, titleY);

        ctx.fillStyle = gradientText;
        ctx.fillText(mainMessage, canvas.width/2, titleY);

        // Ícone de vitória animado
        if (this.victory) {
            ctx.save();
            ctx.font = '96px FontAwesome';
            ctx.fillStyle = '#FFEC6C';
            ctx.shadowColor = 'rgba(255, 215, 0, 0.5)';
            ctx.shadowBlur = 20;
            ctx.fillText('\uf024', canvas.width/2, titleY + 120 + 10*Math.sin(time*3));
            ctx.restore();
        }

        // Seção de pontuação com efeito de brilho
        ctx.save();
        ctx.font = '48px FontAwesome';
        ctx.fillStyle = '#C0C0C0';
        ctx.shadowColor = 'rgba(255, 255, 255, 0.3)';
        ctx.shadowBlur = 15;
        ctx.fillText('\uf091', canvas.width/2 - 120, 380);

        // Pontuação fixa
        ctx.font = '32px "Press Start 2P"';
        ctx.fillStyle = '#00FF00';
        ctx.shadowBlur = 0;
        ctx.fillText(
            this.score.toString(),
            canvas.width/2 + 20,
            380
        );
        ctx.restore();

        // Instrução de reiniciar com efeito de piscar
        ctx.font = '24px FontAwesome';
        ctx.fillStyle = '#00FF00';
        ctx.shadowColor = 'rgba(0, 255, 0, 0.5)';
        ctx.shadowBlur = 10;
        ctx.fillText('\uf0e7', canvas.width/2 - 40, 450 + 10*Math.sin(time*2));

        ctx.font = '18px "Press Start 2P"';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(subMessage, canvas.width/2, titleY + 50);

        // Partículas flutuantes
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        for(let i = 0; i < 50; i++) {
            ctx.beginPath();
            ctx.arc(
                Math.random() * canvas.width,
                Math.random() * canvas.height,
                Math.random() * 2,
                0, Math.PI*2
            );
            ctx.fill();
        }

        // Add hole-specific effects
        if (this.deathByHole) {
            // Dark vortex animation
            ctx.save();
            ctx.beginPath();
            ctx.arc(canvas.width/2, canvas.height/2 + 100, 50 + 20*Math.sin(time*3), 0, Math.PI*2);
            const gradient = ctx.createRadialGradient(
                canvas.width/2, canvas.height/2 + 100, 10,
                canvas.width/2, canvas.height/2 + 100, 70
            );
            gradient.addColorStop(0, 'rgba(0, 0, 0, 0.8)');
            gradient.addColorStop(1, 'rgba(139, 0, 0, 0.5)');
            ctx.fillStyle = gradient;
            ctx.fill();
            ctx.restore();

            // Falling particles
            ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
            for(let i = 0; i < 20; i++) {
                ctx.beginPath();
                ctx.arc(
                    canvas.width/2 + Math.random()*100 - 50,
                    canvas.height/2 + 150 + (time*100 % 300),
                    2 + Math.random()*3,
                    0, Math.PI*2
                );
                ctx.fill();
            }
        }
        ctx.restore(); // Restaurar estado original
    }

    drawPauseScreen() {
        ctx.save(); // Salvar estado do contexto
        // Fundo estilizado
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Ícone de pausa grande
        ctx.font = '96px FontAwesome';
        ctx.fillStyle = '#1E90FF';
        ctx.textAlign = 'center';
        ctx.fillText('\uf04c', canvas.width/2, 250); // Ícone de pausa

        // Texto de instrução
        ctx.font = '24px "Press Start 2P"';
        ctx.fillStyle = 'white';
        ctx.fillText('PRESSIONE P PARA CONTINUAR', canvas.width/2, 350);

        // Adicionar detalhes de botão
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.strokeRect(canvas.width/2 - 100, 360, 200, 50);
        ctx.font = '18px FontAwesome';
        ctx.fillStyle = '#40E0D0';
        ctx.fillText('\uf11b', canvas.width/2 - 70, 400); // Ícone de gamepad
        ctx.restore(); // Restaurar estado original
    }

    async loadGameResources() {
        try {
            this.renderLoadingScreen();

            // Carregar recursos primeiro
            await this.resourceManager.loadAll();

            // Inicializar levelManager APÓS carregar recursos
            this.levelManager = new LevelManager(this.resourceManager, canvas);

            // Só resetar depois de tudo carregado
            this.reset();

            // Garantir que sai do estado de loading
            this.loading = false;

            // Forçar redesenho imediato
            this.render();

        } catch (error) {
            console.error('Erro no carregamento:', error);
            this.loading = false;
            this.titleScreen = true; // Volta para a tela inicial
            this.showErrorScreen();
        }
    }

    // Adicionar este método para debug
    showErrorScreen() {
        ctx.fillStyle = '#ffebee';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = '#d32f2f';
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Erro ao carregar recursos!', canvas.width/2, canvas.height/2 - 30);
        ctx.fillText('Recarregue a página para tentar novamente', canvas.width/2, canvas.height/2 + 30);

        // Botão de recarregar
        ctx.fillStyle = '#1976d2';
        ctx.fillRect(canvas.width/2 - 75, canvas.height/2 + 60, 150, 40);
        ctx.fillStyle = 'white';
        ctx.fillText('Recarregar', canvas.width/2, canvas.height/2 + 85);
    }
}

// Inicializar e começar o jogo
const game = new Game();
game.init();
