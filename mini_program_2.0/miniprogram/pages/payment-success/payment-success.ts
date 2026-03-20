// pages/payment-success/payment-success.ts
// 帮帮农 C2F 直提模式小程序 - 支付成功页面
// Task 4: 支付成功反馈 - 巨大绿色对勾 + 云喇叭提示

// 导入工具类
import mockData = require('../../utils/mockData');
import api = require('../../utils/api');

// 获取应用实例
const app = getApp<IAppOption>();

Page({
  data: {
    // 支付信息
    farm: null as any,
    amount: '0.00',
    weight: 0,
    savingFee: '0.00',
    paymentTime: '',
    
    // 环保信息
    carbonReduction: '0.0'
  },

  // 生命周期函数--监听页面加载
  async onLoad(options) {
    // 获取参数
    const farmId = options.farmId;
    const dbId = options.dbId;
    const amount = options.amount || '0.00';
    const weight = options.weight ? parseFloat(options.weight) : 0;
    const savingFee = options.savingFee || '0.00';
    
    // 设置支付时间
    const now = new Date();
    const paymentTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    
    // 计算碳减排量 (模拟数据: 每斤产品运输减少0.2kg碳排放)
    const carbonReduction = (weight * 0.2).toFixed(1);
    
    // 获取农场信息
    let farm = null;
    
    // 优先从后端API获取
    if (dbId) {
      try {
        farm = await api.getFarmDetail(parseInt(dbId));
      } catch (error) {
        console.error('从后端获取农场信息失败:', error);
      }
    }
    
    // 如果后端获取失败，从模拟数据获取
    if (!farm && farmId) {
      farm = mockData.getFarmById(farmId);
    }
    
    if (farm) {
      this.setData({
        farm,
        amount,
        weight,
        savingFee,
        paymentTime,
        carbonReduction
      });
      
      // ========================================
      // TODO: Call backend API to trigger IoT voice speaker at farmer's house
      // 调用后端API触发农户家的物联网云喇叭
      // 
      // 真实场景中，这里应该调用后端API：
      // POST /api/iot/voice-broadcast
      // 请求体: {
      //   farmerId: farm.farmerId || farm.id,
      //   amount: amount,
      //   message: "微信支付到账 " + amount + " 元"
      // }
      // 
      // 后端收到请求后，通过OneNET平台向农户的STM32设备发送指令
      // 设备收到指令后，通过云喇叭播报: "微信支付到账 XX 元"
      // ========================================
      this.triggerCloudSpeaker(farm, amount);
      
    } else {
      this.showError('未找到农场信息');
    }
    
    // 播放成功音效
    this.playSuccessSound();
  },
  
  /**
   * 触发云喇叭播报
   * 模拟调用后端API触发农户家的物联网云喇叭
   */
  triggerCloudSpeaker(farm: any, amount: string) {
    // ========================================
    // TODO: Call backend API to trigger IoT voice speaker at farmer's house
    // 调用后端API触发农户家的物联网云喇叭
    // API示例: POST /api/iot/voice-broadcast
    // 请求体: { farmerId: farm.farmerId, amount: amount }
    // 云喇叭播报内容: "微信支付到账 XX 元"
    // ========================================
    
    console.log('========================================');
    console.log('云喇叭触发 - IoT Voice Speaker Trigger');
    console.log('========================================');
    console.log(`农户: ${farm.farmName || farm.farmerName}`);
    console.log(`农户ID: ${farm.id}`);
    console.log(`支付金额: ¥${amount}`);
    console.log(`播报内容: "微信支付到账 ${amount} 元"`);
    console.log('========================================');
    
    // 真实实现示例（注释状态）：
    // wx.request({
    //   url: 'http://localhost:9090/api/iot/voice-broadcast',
    //   method: 'POST',
    //   data: {
    //     farmerId: farm.farmerId || farm.id,
    //     amount: parseFloat(amount),
    //     message: `微信支付到账 ${amount} 元`
    //   },
    //   success: (res) => {
    //     console.log('云喇叭触发成功:', res);
    //   },
    //   fail: (err) => {
    //     console.error('云喇叭触发失败:', err);
    //   }
    // });
  },
  
  // 播放支付成功音效
  playSuccessSound() {
    try {
      const innerAudioContext = wx.createInnerAudioContext();
      innerAudioContext.src = '/audio/success.mp3';
      innerAudioContext.play();
      innerAudioContext.onError((err) => {
        // 音频文件不存在时静默处理
        console.log('音效文件不存在，跳过播放');
      });
    } catch (error) {
      console.log('播放音效失败:', error);
    }
  },

  // 返回首页
  goToHome() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  },

  // 跳转到个人中心
  goToProfile() {
    wx.switchTab({
      url: '/pages/profile/profile'
    });
  },

  // 显示错误提示
  showError(message: string) {
    wx.showToast({
      title: message,
      icon: 'none'
    });
  },

  // 页面分享
  onShareAppMessage() {
    const { farm, weight, carbonReduction } = this.data;
    if (farm) {
      return {
        title: `我刚从${farm.farmName || farm.farmerName}购买了${weight}${farm.unit || '斤'}${farm.cropName}，减少了${carbonReduction}kg碳排放！`,
        path: '/pages/index/index',
        imageUrl: farm.images ? farm.images[0] : farm.coverImage
      };
    }
    return {
      title: '帮帮农 - 产地直提新模式',
      path: '/pages/index/index'
    };
  }
});
