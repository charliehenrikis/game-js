import Sprite from './Sprite.js';
import { CONFIG } from './config.js';

export default class Platform extends Sprite {
    constructor(x, y, width, moveHorizontal = false, moveVertical = false, range = 150, speed = 1, resourceManager = null) {
        super(x, y, width, CONFIG.PLATFORM_HEIGHT, 'green');
        this.originalX = x;
        this.originalY = y;
        this.moveHorizontal = moveHorizontal;
        this.moveVertical = moveVertical;
        this.range = range;
        this.speed = speed;
        this.direction = 1;
        this.attachedPlayer = null;
        this.resources = resourceManager;
        this.animationOffset = Math.random() * Math.PI * 2; // Offset aleatório para animação
        this.grassHeight = 5; // Altura da grama no topo da plataforma
    }

    update() {
        const previousX = this.x;
        const previousY = this.y;

        if (this.moveHorizontal) {
            this.x += this.speed * this.direction;
            if (Math.abs(this.x - this.originalX) > this.range) {
                this.direction *= -1;
            }
        }

        if (this.moveVertical) {
            this.y += this.speed * this.direction;
            if (Math.abs(this.y - this.originalY) > this.range) {
                this.direction *= -1;
            }
        }

        // Move player along with platform if standing on it
        if (this.attachedPlayer) {
            const deltaX = this.x - previousX;
            const deltaY = this.y - previousY;
            this.attachedPlayer.x += deltaX;
            this.attachedPlayer.y += deltaY;
        }
    }

    attachPlayer(player) {
        this.attachedPlayer = player;
    }

    detachPlayer() {
        this.attachedPlayer = null;
    }

    draw(ctx) {
        if (!this.active) return;

        const platformImage = this.resources ? this.resources.getImage('platform') : null;

        // Adicionar efeito de flutuação suave para plataformas móveis
        let offsetY = 0;
        if (this.moveHorizontal || this.moveVertical) {
            offsetY = Math.sin(Date.now() * 0.003 + this.animationOffset) * 2;
        }

        // Desenhar sombra sob a plataforma para dar profundidade
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(this.x + 5, this.y + CONFIG.PLATFORM_HEIGHT + offsetY + 2, this.width - 10, 5);

        if (platformImage) {
            // Calcular a largura real da plataforma baseada na imagem
            const repeatCount = Math.ceil(this.width / platformImage.width);
            const actualWidth = repeatCount * platformImage.width;

            // Atualizar a largura da plataforma para corresponder exatamente à imagem
            this.width = actualWidth;

            // Desenhar a imagem da plataforma, repetindo horizontalmente
            for (let i = 0; i < repeatCount; i++) {
                ctx.drawImage(
                    platformImage,
                    this.x + i * platformImage.width,
                    this.y + offsetY,
                    platformImage.width,
                    CONFIG.PLATFORM_HEIGHT
                );
            }
        } else {
            // Desenhar terra (parte principal da plataforma)
            const earthGradient = ctx.createLinearGradient(this.x, this.y + offsetY, this.x, this.y + offsetY + CONFIG.PLATFORM_HEIGHT);
            earthGradient.addColorStop(0, '#8B4513'); // Marrom escuro no topo
            earthGradient.addColorStop(0.7, '#A0522D'); // Marrom médio no meio
            earthGradient.addColorStop(1, '#6B4226'); // Marrom mais escuro na base
            ctx.fillStyle = earthGradient;
            ctx.fillRect(this.x, this.y + offsetY + this.grassHeight, this.width, CONFIG.PLATFORM_HEIGHT - this.grassHeight);

            // Desenhar grama no topo
            const grassGradient = ctx.createLinearGradient(this.x, this.y + offsetY, this.x, this.y + offsetY + this.grassHeight);
            grassGradient.addColorStop(0, '#7CFC00'); // Verde claro no topo
            grassGradient.addColorStop(1, '#4CAF50'); // Verde mais escuro na base
            ctx.fillStyle = grassGradient;
            ctx.fillRect(this.x, this.y + offsetY, this.width, this.grassHeight);

            // Adicionar textura de terra (pequenos pontos)
            ctx.fillStyle = 'rgba(139, 69, 19, 0.3)';
            for (let i = 0; i < this.width; i += 5) {
                for (let j = this.grassHeight; j < CONFIG.PLATFORM_HEIGHT; j += 4) {
                    if (Math.random() > 0.7) {
                        ctx.fillRect(this.x + i, this.y + offsetY + j, 2, 2);
                    }
                }
            }

            // Adicionar detalhes de grama (pequenas linhas verticais)
            ctx.strokeStyle = '#8BC34A';
            ctx.lineWidth = 1;
            for (let i = 0; i < this.width; i += 8) {
                if (Math.random() > 0.5) {
                    const grassHeight = Math.random() * 3 + 2;
            ctx.beginPath();
                    ctx.moveTo(this.x + i, this.y + offsetY + this.grassHeight);
                    ctx.lineTo(this.x + i, this.y + offsetY - grassHeight);
                    ctx.stroke();
                }
            }
        }

        // Adicionar brilho nas bordas para plataformas móveis
        if (this.moveHorizontal || this.moveVertical) {
            const glowIntensity = (Math.sin(Date.now() * 0.005) + 1) * 0.5;
            ctx.fillStyle = `rgba(255, 255, 255, ${glowIntensity * 0.3})`;
            ctx.fillRect(this.x, this.y + offsetY, 5, CONFIG.PLATFORM_HEIGHT);
            ctx.fillRect(this.x + this.width - 5, this.y + offsetY, 5, CONFIG.PLATFORM_HEIGHT);
        }
    }
}
