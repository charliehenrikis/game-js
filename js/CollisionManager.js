export default class CollisionManager {
    static checkCollision(obj1, obj2) {
        if (!obj1.active || !obj2.active) return false;

        // Adicionar uma pequena margem de tolerância para evitar colisões falsas
        const margin = 2;

        const bounds1 = {
            left: obj1.x + margin,
            top: obj1.y + margin,
            right: obj1.x + obj1.width - margin,
            bottom: obj1.y + obj1.height - margin
        };

        const bounds2 = {
            left: obj2.x + margin,
            top: obj2.y + margin,
            right: obj2.x + obj2.width - margin,
            bottom: obj2.y + obj2.height - margin
        };

        return bounds1.left < bounds2.right &&
               bounds1.right > bounds2.left &&
               bounds1.top < bounds2.bottom &&
               bounds1.bottom > bounds2.top;
    }
}
