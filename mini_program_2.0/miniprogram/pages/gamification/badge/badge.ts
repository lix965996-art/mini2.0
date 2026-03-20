// pages/gamification/badge/badge.ts
import mockData = require('../../../utils/mockData');

Page({
  data: {
    userInfo: {
      avatar: '/images/default-avatar.png',
      nickname: '微信用户'
    },
    level: 3,
    totalSavings: 840,
    carbonReduction: 12.5,
    medalCount: 2,
    
    badges: [
      {
        id: 1,
        name: '苹果猎人',
        icon: '/images/medal1.png', // 需替换为实际图片
        description: '授予在不同农场购买苹果超过5次的助农先锋。',
        condition: '购买苹果类产品 5 单',
        current: 3,
        target: 5,
        unlocked: false
      },
      {
        id: 2,
        name: '助农大使',
        icon: '/images/medal2.png',
        description: '成功发起并完成3次团购，带动社区助农消费。',
        condition: '发起团购 3 次',
        current: 3,
        target: 3,
        unlocked: true,
        unlockTime: '2023-10-01'
      },
      {
        id: 3,
        name: '行程万里',
        icon: '/images/medal1.png',
        description: '前往农场自提总里程累计超过100公里。',
        condition: '自提里程 100 km',
        current: 120,
        target: 100,
        unlocked: true,
        unlockTime: '2023-09-15'
      },
      {
        id: 4,
        name: '早鸟先锋',
        icon: '/images/medal2.png',
        description: '连续3周在早晨9点前完成预约打卡。',
        condition: '早起打卡 3 周',
        current: 1,
        target: 3,
        unlocked: false
      },
      {
        id: 5,
        name: '环保卫士',
        icon: '/images/eco.png',
        description: '累计减少碳排放超过50kg。',
        condition: '碳减排 50 kg',
        current: 12.5,
        target: 50,
        unlocked: false
      },
      {
        id: 6,
        name: '分享达人',
        icon: '/images/tips.png',
        description: '分享农场动态超过20次。',
        condition: '分享 20 次',
        current: 8,
        target: 20,
        unlocked: false
      }
    ],
    
    rankingList: [
      { rank: 1, name: '李阿姨', avatar: '/images/default-avatar.png', score: 9800 },
      { rank: 2, name: '张三', avatar: '/images/default-avatar.png', score: 8500 },
      { rank: 3, name: '王五', avatar: '/images/default-avatar.png', score: 7200 },
      { rank: 4, name: '我', avatar: '/images/default-avatar.png', score: 5600 },
      { rank: 5, name: '赵六', avatar: '/images/default-avatar.png', score: 4300 }
    ],
    
    showDetail: false,
    currentBadge: null as any
  },

  onLoad() {
    // 获取用户信息
    const app = getApp<IAppOption>();
    if (app.globalData.userInfo) {
      this.setData({
        'userInfo.nickname': app.globalData.userInfo.nickname || '微信用户',
        'userInfo.avatar': app.globalData.userInfo.avatar || '/images/default-avatar.png'
      });
    }
  },

  showBadgeDetail(e: any) {
    const id = e.currentTarget.dataset.id;
    const badge = this.data.badges.find(b => b.id === id);
    if (badge) {
      this.setData({
        currentBadge: badge,
        showDetail: true
      });
    }
  },

  closeDetail() {
    this.setData({
      showDetail: false,
      currentBadge: null
    });
  },
  
  preventBubble() {
    // 阻止冒泡
  },

  onShareAppMessage() {
    if (this.data.showDetail && this.data.currentBadge) {
      return {
        title: `我获得了【${this.data.currentBadge.name}】勋章，快来看看！`,
        path: '/pages/gamification/badge/badge'
      };
    }
    return {
      title: '我在帮帮农不仅省了钱，还获得了助农勋章！',
      path: '/pages/gamification/badge/badge'
    };
  }
});
