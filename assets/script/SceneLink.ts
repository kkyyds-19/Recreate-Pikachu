import { _decorator, Button, Component, director } from 'cc'

const { ccclass, property } = _decorator

@ccclass('SceneLink')
export class SceneLink extends Component {

    @property({ tooltip: '点击当前节点上的按钮时打开的场景名称' })
    public destination = ''

    // 启用时监听同一节点上的按钮。
    protected onEnable(): void {
        this.node.on(Button.EventType.CLICK, this.openScene, this)
    }

    // 禁用时注销按钮监听，避免重复绑定。
    protected onDisable(): void {
        this.node.off(Button.EventType.CLICK, this.openScene, this)
    }

    // 点击时切换到检查器中指定的场景。
    private openScene(): void {
        if (this.destination) {
            director.loadScene(this.destination)
        }
    }
}
