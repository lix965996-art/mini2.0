// pages/scan/scan.ts
// 帮帮农 C2F 直提模式小程序 - 扫码支付页面
// Task 4: 实现扫码支付逻辑

// 导入工具类
import mockData = require('../../utils/mockData');
import api = require('../../utils/api');

// 获取应用实例
const app = getApp<IAppOption>();

Page({
  data: {
    // 扫码状态
    scanning: false,

    // 扫描结果
    scannedFarm: null as any,
    
    // 支付信息
    actualWeight: 10,
    totalPrice: '0.00',
    savingFee: '0.00',
    
    // 最近交易记录
    recentPayments: [] as any[],
    
    // 数据库ID（用于后端API）
    dbId: null as number | null
  },

  /**
   * 生命周期函数--监听页面加载
   * 支持从URL参数获取farmId（通过扫描农户墙上的二维码进入）
   */
  onLoad(options) {
    // 检查是否有farmId参数（通过二维码扫描进入）
    const farmId = options.farmId;
    const dbId = options.dbId;
    
    if (farmId || dbId) {
      // 直接加载农场信息，跳过扫码步骤
      this.loadFarmInfo(farmId, dbId ? parseInt(dbId) : null);
    } else {
      // 加载最近交易记录
      this.loadRecentPayments();
    }
  },
  
  // 生命周期函数--监听页面显示
  onShow() {
    // 每次显示页面都刷新交易记录（如果没有扫描结果）
    if (!this.data.scannedFarm) {
      this.loadRecentPayments();
    }
  },

  /**
   * 从URL参数加载农场信息
   * 场景：买家扫描农户墙上的二维码后进入此页面
   */
  async loadFarmInfo(farmId: string | undefined, dbId: number | null) {
    wx.showLoading({ title: '加载中...', mask: true });
    
    try {
      let farm = null;
      
      // 优先从后端API获取
      if (dbId) {
        farm = await api.getFarmDetail(dbId);
        this.setData({ dbId });
      }
      
      // 如果后端获取失败，从模拟数据获取
      if (!farm && farmId) {
        farm = mockData.getFarmById(farmId);
      }
      
      if (farm) {
        // 设置默认重量和计算价格
        const weight = 10;
        const price = farm.price || 3.5;
        const totalPrice = (price * weight).toFixed(2);
        const savingFee = (weight * 1.5).toFixed(2); // 每斤节省1.5元物流费
        
        this.setData({
          scannedFarm: farm,
          actualWeight: weight,
          totalPrice,
          savingFee
        });
        
        wx.hideLoading();
      } else {
        wx.hideLoading();
        wx.showToast({
          title: '无效的农户码',
          icon: 'none'
        });
      }
    } catch (error) {
      console.error('加载农场信息失败:', error);
      wx.hideLoading();
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    }
  },

  // 加载最近交易记录
  loadRecentPayments() {
    try {
      // 获取用户ID
      const userId = app.globalData.userInfo ? app.globalData.userInfo.id : 'user001';

      // 获取支付记录
      const payments = mockData.payments.filter(payment => payment.userId === userId);
      
      // 补充农场信息
      const paymentsWithFarm = payments.map(payment => {
        const farm = mockData.getFarmById(payment.farmId);
        return {
          ...payment,
          farmName: farm ? (farm.farmName || farm.farmerName) : '未知农场',
          cropName: farm ? farm.cropName : '未知农产品'
        };
      });

      // 按日期降序排序
      const sortedPayments = paymentsWithFarm.sort((a, b) => {
        // iOS 兼容：将 "yyyy-MM-dd HH:mm" 转换为 "yyyy-MM-ddTHH:mm"
        const dateA = new Date(a.dateTime.replace(' ', 'T')).getTime();
        const dateB = new Date(b.dateTime.replace(' ', 'T')).getTime();
        return dateB - dateA;
      });

      // 只显示最近5条
      this.setData({
        recentPayments: sortedPayments.slice(0, 5)
      });
    } catch (error) {
      console.error('加载最近交易记录失败:', error);
    }
  },

  // 开始扫码
  startScan() {
    // 设置为扫描状态
    this.setData({
      scanning: true
    });

    // 调用微信扫一扫功能
    wx.scanCode({
      scanType: ['qrCode'],
      success: (res) => {
        // 解析二维码内容
        this.handleScanResult(res.result);
      },
      fail: (err) => {
        console.log('扫码失败:', err);
        // 用户取消不提示
        if (err.errMsg && !err.errMsg.includes('cancel')) {
          wx.showToast({
            title: '扫码失败',
            icon: 'none'
          });
        }
      },
      complete: () => {
        // 重置扫描状态
        this.setData({
          scanning: false
        });
      }
    });
  },

  // 处理扫码结果
  handleScanResult(result: string) {
    try {
      // 解析二维码内容
      // 真实场景中，二维码内容可能是：
      // https://bangbangnong.com/pay?farmId=farm001&dbId=1
      
      let farmId = '';
      let dbId: number | null = null;
      
      // 尝试从URL中提取参数
      try {
        const url = new URL(result);
        farmId = url.searchParams.get('farmId') || '';
        const dbIdStr = url.searchParams.get('dbId');
        if (dbIdStr) {
          dbId = parseInt(dbIdStr);
        }
      } catch (e) {
        // 如果不是URL，尝试直接使用作为ID
        farmId = result;
      }
      
      // 如果没有提取到farmId，随机选择一个农场（仅用于演示）
      if (!farmId && !dbId) {
        const farms = mockData.farmList;
        const randomFarm = farms[Math.floor(Math.random() * farms.length)];
        farmId = randomFarm.id;
      }

      // 加载农场信息
      this.loadFarmInfo(farmId, dbId);
      
    } catch (error) {
      console.error('处理扫码结果失败:', error);
      wx.showToast({
        title: '解析二维码失败',
        icon: 'none'
      });
    }
  },

  // 减少重量
  decreaseWeight() {
    const { actualWeight } = this.data;
    
    if (actualWeight <= 1) return;
    
    const newWeight = actualWeight - 1;
    this.setData({
      actualWeight: newWeight
    });
    
    this.calculatePrice(newWeight);
  },

  // 增加重量
  increaseWeight() {
    const { actualWeight, scannedFarm } = this.data;
    
    // 最大不超过库存或100
    const stock = scannedFarm.number || scannedFarm.stock || 100;
    const maxWeight = stock > 100 ? 100 : stock;
    
    if (actualWeight >= maxWeight) return;
    
    const newWeight = actualWeight + 1;
    this.setData({
      actualWeight: newWeight
    });
    
    this.calculatePrice(newWeight);
  },

  // 重量输入
  onWeightInput(e: any) {
    let weight = parseFloat(e.detail.value);
    
    // 检查是否为有效数字
    if (isNaN(weight)) {
      weight = 1;
    }
    
    // 限制最小值和最大值
    const { scannedFarm } = this.data;
    const stock = scannedFarm.number || scannedFarm.stock || 100;
    const maxWeight = stock > 100 ? 100 : stock;
    
    if (weight < 1) weight = 1;
    if (weight > maxWeight) weight = maxWeight;
    
    this.setData({
      actualWeight: weight
    });
    
    this.calculatePrice(weight);
  },

  /**
   * 计算价格
   * 根据重量 x 单价 = 总金额
   */
  calculatePrice(weight: number) {
    const { scannedFarm } = this.data;
    
    // 获取单价
    const price = scannedFarm.price || 3.5;
    
    // 计算总价: 重量 x 单价
    const totalPrice = (price * weight).toFixed(2);
    
    // 计算节省费用（每斤节省1.5元物流费）
    const savingFee = (weight * 1.5).toFixed(2);
    
    this.setData({
      totalPrice,
      savingFee
    });
  },

  /**
   * 处理支付
   * 模拟调用微信支付接口
   */
  processPayment() {
    const { scannedFarm, actualWeight, totalPrice } = this.data;
    
    if (!scannedFarm) {
      wx.showToast({
        title: '请先扫描农户码',
        icon: 'none'
      });
      return;
    }
    
    if (actualWeight <= 0) {
      wx.showToast({
        title: '请输入有效重量',
        icon: 'none'
      });
      return;
    }
    
    // 显示加载中
    wx.showLoading({
      title: '正在支付...',
      mask: true
    });
    
    // ========================================
    // 模拟调用微信支付接口
    // 真实场景中，这里应该调用后端API获取支付参数
    // 然后调用 wx.requestPayment 发起微信支付
    // ========================================
    // wx.requestPayment({
    //   timeStamp: '',
    //   nonceStr: '',
    //   package: '',
    //   signType: 'MD5',
    //   paySign: '',
    //   success: () => { this.completePayment(); },
    //   fail: (err) => { console.error('支付失败:', err); }
    // });
    
    // 模拟支付延迟
    setTimeout(() => {
      wx.hideLoading();
      
      // 模拟支付完成
      this.completePayment();
    }, 1500);
  },

  /**
   * 完成支付
   * 支付成功后的处理逻辑
   */
  completePayment() {
    const { scannedFarm, actualWeight, totalPrice, savingFee, dbId } = this.data;
    
    try {
      // 创建支付记录
      const paymentData = {
        farmId: scannedFarm.id,
        userId: app.globalData.userInfo ? app.globalData.userInfo.id : 'user001',
        amount: parseFloat(totalPrice),
        weight: actualWeight,
        cropName: scannedFarm.cropName
      };
      
      // 添加支付记录到模拟数据
      mockData.addPayment(paymentData);
      
      // ========================================
      // TODO: Call backend API to trigger IoT voice speaker at farmer's house
      // 调用后端API触发农户家的物联网云喇叭
      // API示例: POST /api/iot/voice-broadcast
      // 请求体: { farmerId: scannedFarm.farmerId, amount: totalPrice }
      // 云喇叭播报内容: "微信支付到账 XX 元"
      // ========================================
      // api.triggerVoiceBroadcast({
      //   farmerId: scannedFarm.farmerId || scannedFarm.id,
      //   amount: totalPrice,
      //   message: `微信支付到账 ${totalPrice} 元`
      // });
      
      console.log('=== 云喇叭触发 ===');
      console.log(`农户: ${scannedFarm.farmName || scannedFarm.farmerName}`);
      console.log(`播报内容: 微信支付到账 ${totalPrice} 元`);
      console.log('==================');
      
      // 跳转到支付成功页面
      let url = `/pages/payment-success/payment-success?farmId=${scannedFarm.id}&amount=${totalPrice}&weight=${actualWeight}&savingFee=${savingFee}`;
      if (dbId) {
        url += `&dbId=${dbId}`;
      }
      
      wx.navigateTo({ url });
      
    } catch (error) {
      console.error('保存支付记录失败:', error);
      wx.showToast({
        title: '支付失败，请重试',
        icon: 'none'
      });
    }
  },
  
  // 清除扫描结果，重新扫码
  clearScan() {
    this.setData({
      scannedFarm: null,
      actualWeight: 10,
      totalPrice: '0.00',
      savingFee: '0.00',
      dbId: null
    });
    this.loadRecentPayments();
  }
});
