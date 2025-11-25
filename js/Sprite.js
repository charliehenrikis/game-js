export default class Sprite {
    constructor(x, y, width, height, color) {
        this.x = x;                // Posição X no canvas
        this.y = y;                // Posição Y no canvas
        this.width = width;        // Largura do sprite
        this.height = height;      // Altura do sprite
        this.color = color;        // Cor de preenchimento (usado como fallback)
        this.active = true;        // Flag para indicar se o sprite está ativo/visível
    }

    // Método para desenhar o sprite no canvas
    draw(ctx) {
        if (!this.active) return;  // Se não estiver ativo, não desenha
        ctx.fillStyle = this.color; // Define a cor de preenchimento
        ctx.fillRect(this.x, this.y, this.width, this.height); // Desenha um retângulo
    }

    // Método de atualização (vazio na classe base, será sobrescrito nas subclasses)
    update() {}

    // Retorna os limites do sprite para detecção de colisões
    getBounds() {
        return {
            left: this.x,
            top: this.y,
            right: this.x + this.width,
            bottom: this.y + this.height
        };
    }
}
