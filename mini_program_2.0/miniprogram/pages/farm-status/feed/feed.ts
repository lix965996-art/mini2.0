// pages/farm-status/feed/feed.ts
import mockData = require('../../../utils/mockData');

Page({
  data: {
    farmId: '',
    farmName: '张大爷的生态园',
    cropStage: '成熟期',
    liveVideoUrl: 'http://wxsnsdy.tc.qq.com/105/20210/snsdyvideodownload?filekey=30280201010421301f0201690402534804102ca905ce620b1241b726bc41dcff44e00204012882540400&bizid=1023&hy=SH&fileparam=302c020101042530230204136ffd93020457e3c4ff02024ef202031e8d7f02030f42400204045a320a0201000400', // 示例视频
    posterUrl: '/images/banner1.png',
    viewerCount: 128,
    
    timeline: [
      {
        id: 1,
        date: '10.15',
        year: '2023',
        stage: '果实成熟',
        weather: '晴 24℃',
        description: '红彤彤的苹果挂满了枝头，糖度测试已达标，欢迎大家来采摘！',
        images: ['/images/crop1.png', '/images/crop2.png']
      },
      {
        id: 2,
        date: '09.20',
        year: '2023',
        stage: '着色期',
        weather: '多云 22℃',
        description: '去除遮光叶片，铺设反光膜，让每一个苹果都能均匀着色。',
        images: ['/images/crop3.png']
      },
      {
        id: 3,
        date: '08.05',
        year: '2023',
        stage: '果实膨大',
        weather: '雷阵雨 28℃',
        description: '雨水充足，果实长势喜人，已完成第三次有机追肥。',
        images: ['/images/crop4.png']
      },
      {
        id: 4,
        date: '06.12',
        year: '2023',
        stage: '疏果套袋',
        weather: '晴 30℃',
        description: '为了保证果实品质，今天开始了繁琐的套袋工作，人工逐个筛选。',
        images: []
      }
    ]
  },

  onLoad(options) {
    const farmId = options.farmId;
    if (farmId) {
      this.setData({ farmId });
      const farm = mockData.getFarmById(farmId);
      if (farm) {
        this.setData({
          farmName: farm.farmName || farm.farmerName,
          cropStage: '成熟期' // 模拟数据
        });
      }
    }
  },

  // 预览图片
  previewImage(e: any) {
    const current = e.currentTarget.dataset.current;
    const urls = e.currentTarget.dataset.urls;
    wx.previewImage({
      current,
      urls
    });
  },

  // 跳转预约
  goToReservation() {
    if (this.data.farmId) {
      wx.navigateTo({
        url: `/pages/reservation/reservation?farmId=${this.data.farmId}`
      });
    } else {
      wx.showToast({ title: '未找到农场信息', icon: 'none' });
    }
  }
});
