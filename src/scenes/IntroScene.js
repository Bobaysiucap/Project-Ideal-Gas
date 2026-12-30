import { Container, Assets, Sprite } from 'pixi.js';
import { createStartScene } from './StartScene';
import { createButton } from '../ui/Button';
import { W, H } from '../core/layout'

export async function createIntroScene(game) {
    const view = new Container()
    const src = `${import.meta.env.BASE_URL}/asset/video/trailer.mp4`
    const texture = await Assets.load({
        src,
        data: {
            autoPlay: false,
            muted: false,
            playsinline: true
        }
    });
    const video = new Sprite(texture);
    video.width = W;
    video.height = H;
    const videoElement = texture.source.resource;

    // Bỏ qua hay xem hết đều đi qua đây, và chỉ một lần
    let left = false
    const leave = () => {
        if (left) return
        left = true
        game.goTo(createStartScene)
    }
    videoElement.addEventListener('ended', leave);

    const button = createButton("Bỏ qua", leave, { width: 150 })
    button.x = W - 100
    button.y = 50

    function addVideo() {
        view.addChild(video)
        view.addChild(button)
        videoElement.play().catch(() => {}) // bấm "Bỏ qua" quá nhanh thì play() bị hủy, không sao
    }
    const playBtnWidth = 280
    const playButton = createButton("Khởi động trò chơi", addVideo, { width: playBtnWidth })
    playButton.x = W / 2
    playButton.y = H / 2
    view.addChild(playButton)

    return {
        view,
        notebook: false,
        music: null, // trailer đã có tiếng riêng
        // game.goTo() gọi hàm này khi rời màn: dừng và giải phóng hẳn video
        destroy() {
            videoElement.removeEventListener('ended', leave)
            videoElement.pause()
            Assets.unload(src)
        }
    }
}