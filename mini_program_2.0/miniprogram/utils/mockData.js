/**
 * 帮帮农C2F直提模式小程序 - 模拟数据服务
 * 由于Web端API尚未联调，此文件提供模拟数据用于界面开发
 */

// 模拟农场列表数据
const farmList = [
  {
    id: 'farm001',
    farmerName: '张大爷家庭农场',
    latitude: 29.117001,
    longitude: 110.479191,
    distance: 2.5,
    cropName: '有机西红柿',
    stock: 500,
    price: 3.5,
    unit: '斤',
    coverImage: '/images/p1.png',
    description: '张大爷家的西红柿种植已有30年历史，采用有机种植方式，不打农药，口感酸甜，深受城里人喜爱。',
    gallery: ['/images/p1.png', '/images/p2.png', '/images/p3.png'],
    farmerInfo: {
      age: 65,
      experience: 30,
      avatar: '/images/default-avatar.png',
      phone: '13800138000',
      certifications: ['有机种植认证', '绿色食品认证']
    },
    address: '湖南省张家界市永定区教字垭镇阳湾村',
    tags: ['有机', '当季', '热门']
  },
  {
    id: 'farm002',
    farmerName: '李奶奶草莓园',
    latitude: 29.127001,
    longitude: 110.489191,
    distance: 3.8,
    cropName: '奶油草莓',
    stock: 200,
    price: 15,
    unit: '斤',
    coverImage: '/images/p2.png',
    description: '李奶奶的草莓园位于山间小溪旁，水质优良，草莓色泽鲜艳，果肉细腻，奶油香味浓郁。',
    gallery: ['/images/p2.png', '/images/crop1.png', '/images/crop2.png'],
    farmerInfo: {
      age: 68,
      experience: 25,
      avatar: '/images/default-avatar.png',
      phone: '13900139000',
      certifications: ['绿色食品认证']
    },
    address: '湖南省张家界市永定区王家坪镇向家湾村',
    tags: ['应季', '网红', '亲子采摘']
  },
  {
    id: 'farm003',
    farmerName: '王叔叔果园',
    latitude: 29.107001,
    longitude: 110.469191,
    distance: 5.2,
    cropName: '脐橙',
    stock: 1000,
    price: 4.5,
    unit: '斤',
    coverImage: '/images/p3.png',
    description: '王叔叔的果园位于张家界山区，阳光充足，昼夜温差大，种植的脐橙汁多皮薄，甜度高达15度以上。',
    gallery: ['/images/p3.png', '/images/crop3.png', '/images/crop4.png'],
    farmerInfo: {
      age: 55,
      experience: 20,
      avatar: '/images/default-avatar.png',
      phone: '13700137000',
      certifications: ['绿色食品认证', '地理标志产品']
    },
    address: '湖南省张家界市永定区教字垭镇大坪村',
    tags: ['畅销', '礼盒', '产地直发']
  },
  {
    id: 'farm004',
    farmerName: '赵婶蔬菜基地',
    latitude: 29.137001,
    longitude: 110.459191,
    distance: 4.3,
    cropName: '有机菠菜',
    stock: 300,
    price: 2.8,
    unit: '斤',
    coverImage: '/images/p4.png',
    description: '赵婶的蔬菜基地采用轮作方式，保持土壤肥力，种植的菠菜叶片肥厚，营养丰富，口感极佳。',
    gallery: ['/images/p4.png', '/images/p5.png', '/images/crop1.png'],
    farmerInfo: {
      age: 52,
      experience: 15,
      avatar: '/images/default-avatar.png',
      phone: '13600136000',
      certifications: ['有机种植认证']
    },
    address: '湖南省张家界市永定区王家坪镇龙潭村',
    tags: ['时令', '叶菜', '现摘现发']
  },
  {
    id: 'farm005',
    farmerName: '刘爷爷稻田',
    latitude: 29.097001,
    longitude: 110.499191,
    distance: 6.7,
    cropName: '富硒大米',
    stock: 2000,
    price: 8,
    unit: '斤',
    coverImage: '/images/p5.png',
    description: '刘爷爷家的稻田位于深山中，使用山泉水灌溉，土壤中富含硒元素，种植的大米颗粒饱满，口感软糯。',
    gallery: ['/images/p5.png', '/images/crop2.png', '/images/crop3.png'],
    farmerInfo: {
      age: 72,
      experience: 50,
      avatar: '/images/default-avatar.png',
      phone: '13500135000',
      certifications: ['无公害农产品认证', '富硒产品认证']
    },
    address: '湖南省张家界市永定区合作桥乡黄泥塘村',
    tags: ['富硒', '有机', '古法种植']
  }
];

// 模拟预约数据
const reservations = [
  {
    id: 'res001',
    farmId: 'farm001',
    userId: 'user001',
    dateTime: '2025-12-15T10:00',
    carNumber: '湘H12345',
    estimatedWeight: 50,
    status: 'pending', // pending, completed, cancelled
    createTime: '2025-12-10T14:30'
  },
  {
    id: 'res002',
    farmId: 'farm002',
    userId: 'user001',
    dateTime: '2025-12-16T14:00',
    carNumber: '湘H12345',
    estimatedWeight: 20,
    status: 'pending',
    createTime: '2025-12-10T15:20'
  }
];

// 模拟用户数据
const userData = {
  id: 'user001',
  nickname: '城市团长',
  avatar: '/images/default-avatar.png',
  phone: '13812345678',
  carNumbers: ['湘H12345', '湘H67890'],
  savedFee: 1280, // 节省的物流费用
  medals: [
    { id: 'medal001', name: '助农先锋', icon: '/images/medal1.png', description: '已帮助10位农户直接销售' },
    { id: 'medal002', name: '环保达人', icon: '/images/medal2.png', description: '减少碳排放达50公斤' },
    { id: 'medal003', name: '乡村振兴', icon: '/images/medal1.png', description: '为乡村经济贡献1000元' }
  ],
  visitHistory: [
    { farmId: 'farm001', date: '2025-11-20', savings: 120 },
    { farmId: 'farm003', date: '2025-11-15', savings: 160 }
  ]
};

// 模拟支付记录
const payments = [
  {
    id: 'pay001',
    farmId: 'farm001',
    userId: 'user001',
    amount: 175,
    weight: 50,
    cropName: '有机西红柿',
    dateTime: '2025-11-20T11:23',
    payMethod: '微信支付'
  },
  {
    id: 'pay002',
    farmId: 'farm003',
    userId: 'user001',
    amount: 225,
    weight: 50,
    cropName: '脐橙',
    dateTime: '2025-11-15T16:12',
    payMethod: '微信支付'
  }
];

// 导出模拟数据
module.exports = {
  farmList,
  reservations,
  userData,
  payments,
  
  // 根据ID获取农场信息
  getFarmById(id) {
    return farmList.find(farm => farm.id === id);
  },
  
  // 根据距离排序农场
  getFarmListSortByDistance() {
    return [...farmList].sort((a, b) => a.distance - b.distance);
  },
  
  // 根据用户ID获取预约列表
  getReservationsByUserId(userId) {
    return reservations.filter(res => res.userId === userId).map(res => {
      const farm = this.getFarmById(res.farmId);
      return {
        ...res,
        farmName: farm ? farm.farmerName : '未知农场',
        cropName: farm ? farm.cropName : '未知农产品',
        coverImage: farm ? farm.coverImage : '/images/default-avatar.png'
      };
    });
  },
  
  // 添加新预约
  addReservation(reservation) {
    const newReservation = {
      id: `res${reservations.length + 1}`.padStart(6, '0'),
      ...reservation,
      status: 'pending',
      createTime: new Date().toLocaleString()
    };
    reservations.push(newReservation);
    return newReservation;
  },
  
  // 添加支付记录
  addPayment(payment) {
    const newPayment = {
      id: `pay${payments.length + 1}`.padStart(6, '0'),
      ...payment,
      dateTime: new Date().toLocaleString(),
      payMethod: '微信支付'
    };
    payments.push(newPayment);
    
    // 计算节省的物流费用 (模拟: 每公斤节省2元物流费)
    const savingFee = payment.weight * 2;
    userData.savedFee += savingFee;
    
    // 添加访问历史
    userData.visitHistory.push({
      farmId: payment.farmId,
      date: new Date().toLocaleDateString(),
      savings: savingFee
    });
    
    return {
      payment: newPayment,
      savingFee
    };
  }
};
