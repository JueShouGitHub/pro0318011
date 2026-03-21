import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  BackHandler,
  Linking,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import WebView, { WebViewMessageEvent } from 'react-native-webview';
import Orientation from 'react-native-orientation-locker';
import { Adjust, AdjustEvent } from 'react-native-adjust';
import { RouteProp, useRoute } from '@react-navigation/native';
import Clipboard from '@react-native-clipboard/clipboard';

type Route = RouteProp<RootStackParamList, 'Logic'>;

export default function MyView() {
  const [data, setData] = useState<{
    flag: boolean;
    url?: string;
    jsstr?: string;
    key?: string;
    ua?: string;
    type?: string;
    extra?: string;
  }>({ flag: false });
  const [uri, setUri] = useState<string | null>('');
  const wvRef = useRef<WebView>(null);
  // 新增：跟踪 WebView 是否能后退
  const [canGoBack, setCanGoBack] = useState(false);
  const [showMask, setShowMask] = useState(true); // 控制遮罩是否显示

  // 获取路由参数 - 必须在组件顶层调用
  const route = useRoute<Route>();
  const routeParams = route.params;

  console.log('=== MyView 组件 ===');
  console.log('route:', route);
  console.log('routeParams:', routeParams);
  console.log('route.key:', route.key);
  console.log('route.name:', route.name);
  console.log('route.params:', route.params);

  const AnimatedView = Animated.View;

  // 初始化 Adjust SDK
  useEffect(() => {
    if (routeParams.sdkKey && routeParams.sdkKey !== '') {
      console.log('准备初始化 Adjust SDK，SDK Key:', routeParams.sdkKey);

      try {
        // 简单初始化，使用 SDK 的 initSdk 方法
        // 注意：这需要在组件挂载后进行
        const initializeAdjust = async () => {
          try {
            const AdjustModule = await import('react-native-adjust');
            const AdjustConfig = AdjustModule.AdjustConfig;
            // 根据环境选择合适的环境
            const environment = __DEV__ ? 'sandbox' : 'production';
            // 创建配置对象
            const config = new AdjustConfig(routeParams.sdkKey!, environment);
            if (__DEV__) {
              //设置打印level
              config.setLogLevel('verbose');
            }
            // 初始化 SDK
            AdjustModule.Adjust.initSdk(config);
            console.log('Adjust SDK 初始化成功');
            getConfig();
          } catch (error) {
            console.error('Adjust SDK 初始化失败:', error);
          }
        };

        initializeAdjust();
      } catch (error) {
        console.error('Adjust SDK 初始化异常:', error);
      }
    }
  }, [routeParams]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const backHandler = () => {
    if (canGoBack && wvRef.current && wvRef && wvRef.current) {
      wvRef.current.goBack();
      return true;
    }
    //BackHandler.exitApp();
    return true;
  };

  // 遮罩层定时器
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowMask(false);
    }, 3000); // 3秒后隐藏遮罩

    return () => clearTimeout(timer); // 清理定时器
  }, []);

  // 监听返回键
  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      backHandler,
    );
    return () => subscription.remove();
  }, [backHandler, canGoBack]); // 依赖 canGoBack，确保最新状态

  // 获取配置信息
  function getConfig() {
    //打印一下 参数
    console.log('routeParams:', routeParams);
    if (routeParams && routeParams.toUrl) {
      setData({
        flag: true,
        url: routeParams.toUrl,
        jsstr: routeParams.config,
        key: routeParams.sdkKey,
        ua: routeParams.userAgent,
        type: routeParams.type,
        extra: routeParams.extra,
      });
      console.log('data:', data);
      console.log('uri:', uri);
      Orientation.lockToPortrait();
      var url = routeParams.toUrl;

      // 定义 URL 参数拼接函数
      const buildUrlWithParams = (baseUrl: string, extraField: any, sdkKey: string | undefined, googleAdId: string | null, adid: string | null): string => {
        let modifiedUrl = baseUrl;

        // 准备参数映射（动态参数值）
        const dynamicParams = {
          ad_app_token: sdkKey || '',
          gps_adid: googleAdId || '',
          adid: adid || '',
          idfa: '',
        };

        // 从 extra 字段中获取配置的参数列表
        let extraConfig: any = {};
        try {
          // 处理 extra 字段可能是 JSON 字符串的情况
          if (typeof extraField === 'string') {
            extraConfig = JSON.parse(extraField);
          } else if (typeof extraField === 'object' && extraField !== null) {
            extraConfig = extraField;
          }
        } catch (e) {
          extraConfig = {};
        }
        // 使用更安全的方式获取 urlParams 配置
        const urlParamsConfig = Array.isArray(extraConfig.urlParams) ? extraConfig.urlParams : [];

        // 构建参数字符串
        let paramsString = '';

        if (Array.isArray(urlParamsConfig) && urlParamsConfig.length > 0) {
          // 使用配置的参数列表
          urlParamsConfig.forEach((configItem: any, index: number) => {
            let paramString = '';

            if (typeof configItem === 'string') {
              // 动态参数：从 dynamicParams 中获取值
              const paramName = configItem;
              if (dynamicParams[paramName as keyof typeof dynamicParams] !== undefined) {
                const paramValue = dynamicParams[paramName as keyof typeof dynamicParams];
                paramString = paramName + '=' + paramValue;
              }
            } else if (typeof configItem === 'object' && configItem !== null) {
              // 固定值参数：直接使用配置的值
              const paramName = Object.keys(configItem)[0];
              const paramValue = configItem[paramName];
              paramString = paramName + '=' + paramValue;
            }

            if (paramString) {
              if (index > 0) paramsString += '&';
              paramsString += paramString;
            }
          });
        } else {
          // 没有配置参数，不进行拼接
          paramsString = '';
        }

        // 拼接参数到 URL
        if (paramsString) {
          if (modifiedUrl && modifiedUrl.includes('?')) {
            modifiedUrl += '&' + paramsString;
          } else {
            modifiedUrl += '?' + paramsString;
          }
        }

        return modifiedUrl;
      };

      // 获取 AdId 需要调用函数并使用回调
      Adjust.getGoogleAdId((googleAdId: string | null) => {
        Adjust.getAdid((adid: string | null) => {
          const modifiedUrl = buildUrlWithParams(
            url,
            routeParams.extra,
            routeParams.sdkKey,
            googleAdId,
            adid
          );

          console.log('修改后的URL:', modifiedUrl);
          setUri(modifiedUrl); // 只在回调中更新URI
        });
      });

    }
  }

  // 处理 WebView 加载请求
  const handleShouldStartLoad = (request: any) => {
    console.log('WebView 尝试打开 URL:', request.url);
    // 拦截示例：禁止打开某个域名
    if (request.url.endsWith('.apk')) {
      Linking.openURL(request.url).then();
      return false;
    }
    if (!request.url.startsWith('http')) {
      return false;
    }
    // if (!request.isTopFrame){
    //   Linking.openURL(request.url).then();
    //   return false;
    // }

    return true;
  };

  // 监听 WebView 消息
  const onMessage = async (event: WebViewMessageEvent): Promise<void> => {
    //console.log('WebView 回传:', event.nativeEvent.data);
    console.log(event);
    const eventData = JSON.parse(event.nativeEvent.data);
    console.log(eventData);
    if (eventData.event === 'openWindow') {
      await Linking.openURL(eventData.params.url);
    } else if (eventData.event === 'setOrientation') {
      if (eventData.params.orientation === 'portrait') {
        Orientation.lockToPortrait();
      } else if (eventData.params.orientation === 'landscape') {
        Orientation.lockToLandscape();
      }
    } else if (eventData.event === 'clipBoard') {
      Clipboard.setString(eventData.params.text);
    } else {
      let adjustEvent = new AdjustEvent(eventData.event);
      if (eventData.params.revenue) {
        adjustEvent.setRevenue(
          Number(eventData.params.revenue),
          eventData.params.currency,
        );
      }
      Adjust.trackEvent(adjustEvent);
    }
  };

  return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar hidden={true} />
      {!showMask && (
        <WebView
          ref={wvRef}
          originWhitelist={['*']}
          source={
            uri === null
              ? { html: '<body style="background:#000"></body>' }
              : { uri }
          }
          userAgent={data.ua != null && data.ua != '' ? data.ua : undefined}
          style={styles.container}
          allowFileAccess={true} // Android 必要
          allowUniversalAccessFromFileURLs={true} // Android 必要
          allowFileAccessFromFileURLs={true} // Android 必要
          domStorageEnabled={true}
          androidLayerType="hardware" // 防卡顿必加
          // 关键：开启 WebView 内置 loading 覆盖层        startInLoadingState={true}
          // renderLoading={() => (
          //   <AnimatedView style={styles.loading}>
          //     <ActivityIndicator size="large" color="#ffffff" />{' '}
          //     <Text style={styles.text}>loading...</Text>{' '}
          //   </AnimatedView>
          // )}
          onNavigationStateChange={navState => {
            // 实时更新是否能后退
            setCanGoBack(navState.canGoBack);
          }}
          onShouldStartLoadWithRequest={handleShouldStartLoad}
          injectedJavaScript={data.flag ? data.jsstr : ''}
          injectedJavaScriptBeforeContentLoaded={data.flag ? data.jsstr : ''}
          onMessage={onMessage}
        />
      )}
      {/* 遮罩层（条件渲染） */}
      {showMask && (
        <View style={styles.container}>
          <View style={styles.view}>
            <AnimatedView style={styles.loading}>
              <ActivityIndicator size="large" color="#ffffff" />
              <Text style={styles.text}>loading...</Text>
            </AnimatedView>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor:'#000'
  },
  view: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  loading: { backgroundColor: '#000' },
  text: {
    color: '#fff',
  },
});
