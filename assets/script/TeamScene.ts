import { _decorator, Button, CCString, Component, Label, Node, Sprite, SpriteFrame } from 'cc'

const { ccclass, property } = _decorator

@ccclass('TeamMember')
class TeamMember {

    @property({ tooltip: '在队伍整备页显示的成员名称' })
    public displayName = ''

    @property({ type: SpriteFrame, tooltip: '选中该成员时展示的角色立绘' })
    public artwork: SpriteFrame | null = null

    @property({ tooltip: '选中此成员时是否播放展示台的专属光效' })
    public showCharacterEffects = false

    @property({ tooltip: '显示在成员信息栏中的等级' })
    public level = '—'

    @property({ tooltip: '显示在成员信息栏中的速度' })
    public speed = '—'

    @property({ tooltip: '显示在属性栏中的成员战力，未配置时显示横线' })
    public combatPower = '—'

    @property({ type: [CCString], tooltip: '按防御、攻击、生命的顺序填写面板预览数值' })
    public battleStats: string[] = []

    @property({ type: [CCString], tooltip: '该成员穿戴的装备名称，按装备格顺序填写' })
    public equipmentNames: string[] = []

    @property({ type: [SpriteFrame], tooltip: '该成员穿戴的装备图标，按装备格顺序绑定' })
    public equipmentArt: SpriteFrame[] = []
}

@ccclass('TeamScene')
export class TeamScene extends Component {

    @property({ type: [TeamMember], tooltip: '按成员头像从左到右配置预览资料' })
    public members: TeamMember[] = []

    @property({ type: [Node], tooltip: '按头像顺序绑定每位成员的选中标记' })
    public selectionMarkers: Node[] = []

    @property({ type: Sprite, tooltip: '承载当前成员立绘的精灵组件' })
    public characterArt: Sprite | null = null

    @property({ type: Node, tooltip: '承载角色专属光效的展示台节点' })
    public characterEffects: Node | null = null

    @property({ type: [Node], tooltip: '按左上、右上、左中、右中、左下、右下绑定装备框光效' })
    public equipmentEffects: Node[] = []

    @property({ type: Label, tooltip: '显示当前成员名称的文本组件' })
    public characterName: Label | null = null

    @property({ type: Label, tooltip: '显示当前成员等级的文本组件' })
    public level: Label | null = null

    @property({ type: Label, tooltip: '显示当前成员速度的文本组件' })
    public speed: Label | null = null

    @property({ type: [Sprite], tooltip: '按左上、右上、左中、右中、左下、右下的顺序绑定装备图标' })
    public equipmentIcons: Sprite[] = []

    @property({ type: [Label], tooltip: '按装备格顺序绑定显示装备名称的文本组件' })
    public equipmentLabels: Label[] = []

    @property({ type: Label, tooltip: '显示装备穿戴数量或所点击装备格的详情' })
    public equipmentDetail: Label | null = null

    @property({ type: [Label], tooltip: '按防御、攻击、生命的顺序绑定属性数值文本' })
    public battleStats: Label[] = []

    @property({ type: Label, tooltip: '显示当前成员战力的文本组件' })
    public combatPower: Label | null = null

    @property({ type: Label, tooltip: '显示培养和替换按钮的预览提示' })
    public actionMessage: Label | null = null

    @property({ type: Label, tooltip: '点击竖版队形按钮时显示当前出战成员顺序' })
    public rosterPreview: Label | null = null

    private activeIndex = 0

    // 进入整备页时同步首位成员和装备栏。
    protected onLoad(): void {
        this.showMember(0)
    }

    // 从头像按钮读取成员编号并切换预览。
    public selectMember(_button: Button, index: string): void {
        this.showMember(Number(index))
    }

    // 从当前成员向左或向右切换，到边界时循环。
    public stepMember(_button: Button, direction: string): void {
        const count = this.members.length
        if (count === 0) {
            return
        }
        const offset = direction === 'previous' ? -1 : 1
        this.showMember((this.activeIndex + offset + count) % count)
    }

    // 打开或收起当前出战成员顺序。
    public toggleRosterPreview(): void {
        const preview = this.rosterPreview
        if (!preview) {
            return
        }

        preview.node.active = !preview.node.active
        if (preview.node.active) {
            preview.string = this.members.map((member, index) => `${index + 1}  ${member.displayName}`).join('    ')
        }
    }

    // 从装备按钮读取格位编号并显示当前穿戴详情。
    public inspectEquipment(_button: Button, index: string): void {
        const slot = Number(index)
        if (!this.equipmentDetail || !this.equipmentLabels[slot]) {
            return
        }
        const name = this.members[this.activeIndex]?.equipmentNames[slot]
        this.equipmentDetail.string = name ? `已穿戴 · ${name}` : `第 ${slot + 1} 格 · 空装备位`
    }

    // 提示当前培养入口的状态，并引导通过顶部头像切换预览。
    public previewAction(_button: Button, action: string): void {
        if (!this.actionMessage) {
            return
        }
        const hints = {
            upgrade: '升级功能待接入',
            evolve: '进化功能待接入',
            replace: '点击顶部头像可切换预览，队员替换待接入',
        }
        this.actionMessage.string = hints[action as keyof typeof hints] ?? ''
    }

    // 同步当前成员的立绘、属性、装备和动画显隐。
    private showMember(index: number): void {
        const member = this.members[index]
        if (!member) {
            return
        }

        this.activeIndex = index
        if (this.characterArt) this.characterArt.spriteFrame = member.artwork
        if (this.characterEffects) this.characterEffects.active = member.showCharacterEffects
        if (this.characterName) this.characterName.string = member.displayName
        if (this.level) this.level.string = member.level
        if (this.speed) this.speed.string = member.speed
        this.battleStats.forEach((label, slot) => {
            label.string = member.battleStats[slot] ?? '—'
        })
        if (this.combatPower) this.combatPower.string = member.combatPower
        if (this.actionMessage) this.actionMessage.string = ''

        this.selectionMarkers.forEach((marker, slot) => {
            marker.active = slot === index
        })
        this.equipmentIcons.forEach((icon, slot) => {
            icon.spriteFrame = member.equipmentArt[slot] ?? null
            const effects = this.equipmentEffects[slot]
            if (effects) effects.active = icon.spriteFrame !== null
        })
        this.equipmentLabels.forEach((label, slot) => {
            label.string = member.equipmentNames[slot] ?? '空装备位'
        })
        if (this.equipmentDetail) {
            const equipped = this.equipmentIcons.filter((_, slot) => member.equipmentArt[slot]).length
            this.equipmentDetail.string = `已穿戴 ${equipped} / ${this.equipmentIcons.length}`
        }
    }
}
