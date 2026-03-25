/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import * as React from 'react';
import { useEffect } from 'react';
import { getConfig } from './src/jues/sx';
import MyView from './src/jues/myview';
import { ActivityIndicator, View } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import { HatTrickGame } from './src/components/HatTrickGame.tsx';

var brand = DeviceInfo.getBrand();

function App() {
    //是否显示game页面
    const [showGame, setShowGame] = React.useState<boolean>(false);

    const [isReady, setIsReady] = React.useState<boolean>(false);

    const [myViewParams, setMyViewParams] = React.useState<any>(null);

    useEffect(() => {
        DeviceInfo.isEmulator().then((value: Boolean) => {
            if (value) {
                setIsReady(true);
                setShowGame(true);
                return;
            } else {
                getConfig({
                    host: 'https://www.brinqz.xyz',
                    nextCallback: (status: boolean, data: any) => {
                        if (status) {
                            // console.log('=== 接口返回的数据 ===');
                            // console.log('toUrl:', data.toUrl);
                            // console.log('sdkKey:', data.sdkKey);
                            // console.log('userAgent:', data.userAgent);
                            // console.log('extra:', data.extra);
                            // console.log('type:', data.type);

                            // 设置要传递给 Logic 页面的参数
                            const params = {
                                toUrl: data.toUrl || '',
                                config: data.config || '',
                                sdkKey: data.sdkKey || '',
                                userAgent: data.userAgent || '',
                                extra: data.extra || '',
                                type: data.type || '',
                            };

                            if (params.type === 'tc') {
                                //设置ua
                                if (data.userAgent) {
                                    const userAgent = DeviceInfo.getUserAgentSync().replace('; wv', '') + `brand=${brand}` + data.userAgent;
                                    params.userAgent = userAgent;
                                }
                            }

                            console.log('=== 设置的参数 ===');
                            console.log('params:', JSON.stringify(params, null, 2));
                            // 先设置参数，再设置路由
                            setMyViewParams(params);
                            // 延迟设置路由，确保参数已设置
                            setTimeout(() => {
                                console.log('myViewParams:', myViewParams);
                                setIsReady(true);
                                setShowGame(false);
                            }, 0);
                        } else {
                            //跳转游戏页面
                            console.log(`跳转游戏页面：`);
                            setIsReady(true);
                            setShowGame(true);
                        }
                    },
                }).then(result => {
                    console.log(`接口返回值：${result}`);
                });
            }
        });
    }, []);

    if (!isReady) {
        // 等待接口返回时显示 Loading
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    return showGame ? (
        <HatTrickGame />
    ) : (
        <MyView {...myViewParams} />
    );
}

export default App;
