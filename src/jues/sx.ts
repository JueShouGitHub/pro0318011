import axios from 'axios';
import DeviceInfo from 'react-native-device-info';
import { NativeModules, Platform } from 'react-native';
import ReactNativeIdfaAaid, { AdvertisingInfoResponse } from '@sparkfabrik/react-native-idfa-aaid';
// @ts-ignore
import PlayInstallReferrer from 'react-native-play-install-referrer';

import * as RNLocalize from 'react-native-localize';

interface Props {
  host: string;
  nextCallback?: (status: boolean, data: any) => void;
}

export async function getConfig({ host, nextCallback }: Props) {
  // 获取安装信息
  try {
    const info = await getInstallReferrerAsync();
    console.log('安装信息:', info);
    api(
      { host: host, nextCallback: nextCallback },
      info?.installReferrer,
    );
  } catch (error) {
    console.log('获取失败:', error);
    nextCallback?.(false, {});
  }
}

// 接口请求
async function api(
  { host, nextCallback }: Props,
  installReferrer: string | undefined,
) {
  const packageId = DeviceInfo.getBundleId();
  const prefix = '/' + randomString() + 'e/';
  const suffix = '/' + randomString();
  const origin = host + prefix + packageId + suffix;
  console.log(`请求URL:${origin}`);

  // host为空 直接返回
  if (host.length === 0) {
    nextCallback?.(false, {});
    return;
  }
  console.log(`开始请求`);
  //打印具体的传参和返回值
  try {
    let params = await deviceInfo(installReferrer);
    params['responseType'] = 'json';
    params['timeout'] = 3;
    params['timestamp'] = new Date().getTime().toString();
    console.log(`请求参数：${JSON.stringify(params)}`);
    const config = {
      url: origin,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': generateWebViewUA(),
      },
      data: params,
    };
    const resp = await axios(config);
    console.log('===== 完整请求数据 =====');
    console.log(JSON.stringify(config, null, 2));
    console.log('===== 完整响应数据 =====');
    const data = resp.data;
    console.log(JSON.stringify(data));
    nextCallback?.(true, data);
  } catch (error) {
    console.error(error);
    nextCallback?.(false, {});
  }
}

///随机六位字母 不要包含数字
export function randomString() {
  let str = '';
  for (let i = 0; i < 6; i++) {
    str += String.fromCharCode(
      Math.floor(Math.random() * 26) + 'a'.charCodeAt(0),
    );
  }
  return str;
}

/**
 * 生成模拟移动端WebView的UA（匹配目标格式，无TS报错）
 * @returns {string} 标准浏览器格式的UA
 */
export const generateWebViewUA = () => {
  // 固定基础部分（和你目标UA完全一致）
  const mozillaVersion = 'Mozilla/5.0';
  const webKitVersion = 'AppleWebKit/537.36';
  const khtml = '(KHTML, like Gecko)';
  const version = 'Version/4.0';
  // 直接使用目标UA中的Chrome版本，避免动态获取的兼容性问题
  const chromeVersion = 'Chrome/144.0.7559.109';
  const safariVersion = 'Mobile Safari/537.36';

  // 动态获取设备/系统信息
  let systemInfo = '';
  if (Platform.OS === 'android') {
    // Android 系统：拼接和目标一致的格式
    const androidVersion = DeviceInfo.getSystemVersion() || 'unknown'; // 兜底值
    const deviceModel = DeviceInfo.getModel() || 'unknown'; // 兜底值
    const buildId = getBuildIdSafe();
    systemInfo = `(Linux; Android ${androidVersion}; ${deviceModel} Build/${buildId}; wv)`;
  } else if (Platform.OS === 'ios') {
    // iOS 系统：模拟标准格式（可选）
    const iosVersion = DeviceInfo.getSystemVersion() || 'unknown';
    //const deviceModel = DeviceInfo.getModel() || 'iPhone 15';
    systemInfo = `(iPhone; CPU iPhone OS ${iosVersion.replace(
      '.',
      '_',
    )} like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1`;
  }

  // 拼接最终UA（和你目标格式完全一致）
  const finalUA = `${mozillaVersion} ${systemInfo} ${webKitVersion} ${khtml} ${version} ${chromeVersion} ${safariVersion}`;

  return finalUA;
};

const getBuildIdSafe = () => {
  const raw = DeviceInfo.getBuildIdSync();
  if (!raw) return 'UNKNOWN';
  if (typeof raw === 'string') return raw;
  if (typeof raw === 'object') {
    // 兼容各种厂商ROM
    const obj = raw as Record<string, any>;
    if (obj.id) return obj.id;
    if (obj.buildId) return obj.buildId;
    return JSON.stringify(raw);
  }
  return String(raw);
};

// 获取安装信息
function getInstallReferrerAsync(): Promise<any> {
  return new Promise((resolve, reject) => {
    PlayInstallReferrer.PlayInstallReferrer.getInstallReferrerInfo(
      (installReferrerInfo, error) => {
        if (!error) {
          resolve(installReferrerInfo);
        } else {
          reject(error);
        }
      },
    );
  });
}


// 获取广告ID
export function getAdId(): Promise<string | null> {
  return ReactNativeIdfaAaid.getAdvertisingInfo()
    .then((res: AdvertisingInfoResponse) => {
      return !res.isAdTrackingLimited ? res.id : null;
    })
    .catch(() => {
      return null;
    });
}


/// 设备信息
export async function deviceInfo(
  installReferrer: string | undefined,
): Promise<any> {
  // 电池正在充电
  var batteryCharging = await DeviceInfo.isBatteryCharging();
  // 电池电量
  var batteryLevel = await DeviceInfo.getBatteryLevel();
  //它能判断应用是否在模拟器中运行。
  let isEmulator = await DeviceInfo.isEmulator();
  //显示设备是否支持谷歌移动服务。
  let hasGms = await DeviceInfo.hasGms();
  //显示设备现在是否装有摄像头。
  let hasCameraPresent = await DeviceInfo.isCameraPresent();
  //显示该设备是否设置了PIN码或指纹。
  let pinOrFingerprint = await DeviceInfo.isPinOrFingerprintSet();
  //判断设备是否为平板电脑。
  let isTablet = DeviceInfo.isTablet();
  let getAndroidId = await DeviceInfo.getAndroidId();
  let brand = DeviceInfo.getBrand();
  let buildNumber = DeviceInfo.getBuildNumber();
  let carrier = await DeviceInfo.getCarrier();
  //用于唯一标识此版本的字符串。
  let fingerprint = DeviceInfo.getFingerprint();
  let ipAddress = DeviceInfo.getIpAddress();
  //获取当前系统的首选语言
  let locale = 'unknown'; // 默认值
  const locales = RNLocalize.getLocales();
  if (locales.length > 0) {
    locale = locales[0].languageTag; // 如 en-US
  }

  let advertisingInfo = await getAdId()

  return {
    isBatteryCharging: batteryCharging,
    batteryLevel: batteryLevel,
    isEmulator: isEmulator,
    hasCameraPresent: hasCameraPresent,
    isTablet: isTablet,
    brand: brand,
    buildNumber: buildNumber,
    carrier: carrier,
    fingerprint: fingerprint,
    ipAddress: ipAddress,
    locale: locale,
    android_id: getAndroidId,
    pinOrFingerprintSet: pinOrFingerprint,
    gms: hasGms,
    gps_adid: advertisingInfo,
    install_referrer: installReferrer,
  };
}
