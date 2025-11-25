import Sprite from './Sprite.js';
import { CONFIG } from './config.js';

export default class Enemy extends Sprite {
    constructor(x, y, patrolArea = 100, type = 'enemy1', resourceManager = null) {
        super(x, y, 60, 60, 'blue');
        this.type = type; // 'enemy1', 'enemy2' ou 'enemy3'
        this.velocityX = -CONFIG.ENEMY_SPEED;
        this.startX = x;
        this.patrolArea = patrolArea;
        this.resources = resourceManager;
        this.animationFrame = 0;
        this.frameCounter = 0;
        this.changeDirectionDelay = 0;
        this.onPlatform = null;
        this.platformOffsetX = 0;
        this.platformBounds = { left: 0, right: 0 }; // Adicionado para armazenar os limites da plataforma
    }

    update() {
        if (!this.active) return;

        // Se estiver em uma plataforma
        if (this.onPlatform) {
            // Atualizar posição baseada na plataforma
            const platformCurrentX = this.onPlatform.x;

            // Calcular a posição relativa à plataforma
            let relativeX = this.platformOffsetX + this.velocityX;

            // Verificar limites da plataforma
            const platformLeft = this.onPlatform.x;
            const platformRight = this.onPlatform.x + this.onPlatform.width;

            // Verificar se o inimigo está saindo da plataforma
            if (relativeX < 0 || relativeX + this.width > this.onPlatform.width) {
                this.velocityX *= -1;
                relativeX = this.platformOffsetX + this.velocityX;
            }

            // Atualizar offset e posição
            this.platformOffsetX = relativeX;
            this.x = platformCurrentX + this.platformOffsetX;
            this.y = this.onPlatform.y - this.height;
        } else {
            // Comportamento normal para inimigos no chão
            this.x += this.velocityX;

            // Patrulhar dentro da área definida
            if (this.x < this.startX - this.patrolArea || this.x > this.startX + this.patrolArea) {
                if (this.changeDirectionDelay <= 0) {
                    this.velocityX *= -1;
                    this.changeDirectionDelay = 30;
                }
            }
        }

        if (this.changeDirectionDelay > 0) {
            this.changeDirectionDelay--;
        }

        // Animação mais lenta
        this.frameCounter++;
        if (this.frameCounter >= 30) {
            this.frameCounter = 0;
            this.animationFrame = (this.animationFrame + 1) % 2;
        }
    }

    draw(ctx) {
        if (!this.active) return;

        const sprite = this.resources ? this.resources.getImage(this.type) : null;

        if (sprite) {
            // Invertendo a direção do desenho do inimigo
            if (this.velocityX < 0) {
                ctx.save();
                ctx.scale(-1, 1);
                ctx.drawImage(sprite, -this.x - this.width, this.y, this.width, this.height);
                ctx.restore();
            } else {
                ctx.drawImage(sprite, this.x, this.y, this.width, this.height);
            }
        } else {
            // Fallback para o retângulo colorido
            super.draw(ctx);
        }
    }
}
