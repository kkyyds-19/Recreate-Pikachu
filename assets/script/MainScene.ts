import { _decorator, AudioClip, AudioSource, Button, Component, Label, Node, UITransform } from 'cc';

const { ccclass, property } = _decorator;

const sections = {
    profile: { title: '旅人档案', description: '等级 1\n冒险从苔风营地开始。' },
    quest: { title: '营地委托', description: '初到苔风营地\n先和营地的伙伴打个招呼，再准备出发。', next: 'companions' },
    companions: { title: '伙伴', description: '风芽兽 · 草木系\n它用叶片感知风向，擅长在林间寻找安全小路。' },
    formation: { title: '编队', description: '队长 · 风芽兽\n其余队伍位置暂未解锁。', next: 'companions' },
    expedition: { title: '冒险地图', description: '第 1 章 · 雾溪林径\n你可以在这里查看出发地点。冒险关卡尚未开放。' },
    bag: { title: '背包', description: '营地补给\n金币 × 1200  ·  晶石 × 80' },
} as const;

type SectionId = keyof typeof sections;
type Section = { title: string; description: string; next?: SectionId };

@ccclass('MainScene')
export class MainScene extends Component {
    @property({ type: Node, tooltip: '主城内容根节点，用于适配不同屏幕比例' })
    public content: Node | null = null;

    @property({ type: Node, tooltip: '随画布等比铺满的主城背景插画节点' })
    public background: Node | null = null;

    @property({ type: Node, tooltip: '入口详情弹层及遮罩的根节点' })
    public detailPanel: Node | null = null;

    @property({ type: Label, tooltip: '入口详情弹层的标题' })
    public detailTitle: Label | null = null;

    @property({ type: Label, tooltip: '入口详情弹层的正文' })
    public detailDescription: Label | null = null;

    @property({ type: Node, tooltip: '详情弹层内跳转至相关入口的按钮' })
    public detailAction: Node | null = null;

    @property({ type: AudioClip, tooltip: '玩家首次点击主城入口后开始循环播放的背景音乐' })
    public backgroundMusic: AudioClip | null = null;

    @property({ type: AudioClip, tooltip: '玩家点击主城入口或弹层按钮时播放的确认音效' })
    public confirmSound: AudioClip | null = null;

    private nextSection: SectionId | undefined;
    private musicSource: AudioSource | null = null;
    private effectsSource: AudioSource | null = null;

    // 监听画布尺寸变化并适配首帧的主城布局。
    protected onEnable(): void {
        this.node.on(Node.EventType.SIZE_CHANGED, this.fitContent, this);
        this.fitContent();
    }

    // 移除画布监听并停止当前场景的背景音乐。
    protected onDisable(): void {
        this.node.off(Node.EventType.SIZE_CHANGED, this.fitContent, this);
        this.musicSource?.stop();
    }

    // 按按钮配置打开对应入口，并在有效点击后启动音频。
    public openSection(_event: Button, route: string): void {
        if (!Object.prototype.hasOwnProperty.call(sections, route)) return;
        this.playInteractionAudio();
        this.showSection(route as SectionId);
    }

    // 关闭入口详情，回到主城界面。
    public closeDetail(): void {
        this.playInteractionAudio();
        if (this.detailPanel) this.detailPanel.active = false;
        this.nextSection = undefined;
    }

    // 跳到当前详情提供的关联入口。
    public openRelatedSection(): void {
        if (!this.nextSection) return;
        this.playInteractionAudio();
        this.showSection(this.nextSection);
    }

    // 让背景铺满画面，等比调整主城内容以保持入口完整可见。
    private fitContent(): void {
        const canvas = this.getComponent(UITransform);
        const content = this.content?.getComponent(UITransform);
        if (!canvas || !content || canvas.width <= 0 || canvas.height <= 0) return;
        const contentScale = Math.min(canvas.width / content.width, canvas.height / content.height);
        this.content?.setScale(contentScale, contentScale, 1);

        const background = this.background?.getComponent(UITransform);
        if (!background || background.width <= 0 || background.height <= 0) return;
        const backgroundScale = Math.max(canvas.width / background.width, canvas.height / background.height);
        this.background?.setScale(backgroundScale, backgroundScale, 1);
    }

    // 更新详情标题、正文和关联按钮，并显示弹层。
    private showSection(sectionId: SectionId): void {
        if (!this.detailPanel || !this.detailTitle || !this.detailDescription) return;
        const section: Section = sections[sectionId];
        this.detailTitle.string = section.title;
        this.detailDescription.string = section.description;
        this.nextSection = section.next;
        if (this.detailAction) this.detailAction.active = this.nextSection !== undefined;
        this.detailPanel.active = true;
    }

    // 在有效点击回调中启动循环音乐，并播放可选的确认音效。
    private playInteractionAudio(): void {
        if (this.backgroundMusic) {
            if (!this.musicSource) {
                this.musicSource = this.addComponent(AudioSource);
                this.musicSource.playOnAwake = false;
                this.musicSource.loop = true;
                this.musicSource.clip = this.backgroundMusic;
            }
            if (!this.musicSource.playing) this.musicSource.play();
        }

        if (this.confirmSound) {
            if (!this.effectsSource) {
                this.effectsSource = this.addComponent(AudioSource);
                this.effectsSource.playOnAwake = false;
            }
            this.effectsSource.playOneShot(this.confirmSound, 0.7);
        }
    }
}

