import Sprite from './Sprite.js';

export default class PowerUp extends Sprite {
    constructor(x, y, type, resourceManager = null) {
        super(x, y, 40, 40, 'purple');
        this.type = type; // 'speed', 'jump', 'invincibility'
        this.animationFrame = 0;
        this.frameCounter = 0;
        this.resources = resourceManager;
    }

    update() {
        // Animação flutuante
        this.frameCounter++;
        if (this.frameCounter >= 5) {
            this.frameCounter = 0;
            this.y += Math.sin(this.animationFrame * 0.2) * 0.5;
            this.animationFrame++;
        }
    }

    draw(ctx) {
        if (!this.active) return;

        // Usar imagem do recurso se disponível
        const powerUpImage = this.resources ? this.resources.getImage(`powerup_${this.type}`) : null;

        if (powerUpImage) {
            // Removido o efeito de borda piscante para o power-up de velocidade
            ctx.drawImage(powerUpImage, this.x, this.y, this.width, this.height);
        } else {
            // Fallback para desenho original
            ctx.fillStyle = this.type === 'speed' ? 'red' :
                            this.type === 'jump' ? 'lime' : 'gold';

            ctx.beginPath();
            ctx.arc(this.x + this.width/2, this.y + this.height/2, this.width/2, 0, Math.PI * 2);
            ctx.fill();

            // Símbolo dentro do power-up
            ctx.fillStyle = 'white';
            ctx.font = '20px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            const symbol = this.type === 'speed' ? '→' :
                          this.type === 'jump' ? '↑' : '★';

            ctx.fillText(symbol, this.x + this.width/2, this.y + this.height/2);
            ctx.textAlign = 'left';
        }

        // Restaurar configurações originais (mantido para outros casos)
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
    }
}
