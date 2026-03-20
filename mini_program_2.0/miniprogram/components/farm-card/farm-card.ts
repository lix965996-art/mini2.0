// components/farm-card/farm-card.ts
Component({
  /**
   * 组件的属性列表
   */
  properties: {
    farm: {
      type: Object,
      value: null
    }
  },

  /**
   * 组件的初始数据
   */
  data: {

  },

  /**
   * 组件的方法列表
   */
  methods: {
    // 点击卡片整体，触发查看详情事件
    handleTap() {
      const { farm } = this.properties;
      if (farm && farm.id) {
        this.triggerEvent('click', { 
          farmId: farm.id,
          dbId: farm.dbId // 传递数据库原始ID
        });
      }
    },

    // 点击"去这里"按钮，触发导航事件
    handleNavigate() {
      const { farm } = this.properties;
      if (farm && farm.id) {
        this.triggerEvent('navigate', { 
          farmId: farm.id,
          dbId: farm.dbId
        });
      }
    }
  }
})
