import { enable, isEnabled, disable } from 'tauri-plugin-autostart-api';
import { DropdownTrigger } from '@nextui-org/react';
import React, { useState, useEffect } from 'react';
import { DropdownMenu } from '@nextui-org/react';
import { DropdownItem } from '@nextui-org/react';
import { useTranslation } from 'react-i18next';
import { CardBody } from '@nextui-org/react';
import { Dropdown } from '@nextui-org/react';
import { info } from 'tauri-plugin-log-api';
import { Button } from '@nextui-org/react';
import { Switch } from '@nextui-org/react';
import 'flag-icons/css/flag-icons.min.css';
import { Input } from '@nextui-org/react';
import { Card } from '@nextui-org/react';
import { invoke } from '@tauri-apps/api';
import { useTheme } from 'next-themes';
import toast, { Toaster } from 'react-hot-toast';
import { Tooltip } from '@nextui-org/react';

import { useConfig } from '../../../../hooks/useConfig';
import { uiLanguage, LanguageFlag, uiLanguageData } from '../../../../utils/language';
import { useToastStyle } from '../../../../hooks';
import { osType } from '../../../../utils/env';

export default function General() {
    const [autoStart, setAutoStart] = useState(false);
    const [isAppStore, setIsAppStore] = useState(false);
    const [fontList, setFontList] = useState(null);
    const [appLanguage, setAppLanguage] = useConfig('app_language', 'en');
    const [appTheme, setAppTheme] = useConfig('app_theme', 'system');
    const [appFont, setAppFont] = useConfig('app_font', 'default');
    const [appFallbackFont, setAppFallbackFont] = useConfig('app_fallback_font', 'default');
    const [appFontSize, setAppFontSize] = useConfig('app_font_size', 16);
    const [transparent, setTransparent] = useConfig('transparent', true);
    const [trayClickEvent, setTrayClickEvent] = useConfig('tray_click_event', 'config');
    const [showIconWhenTextIsSelected, setShowIconWhenTextIsSelected] = useConfig(
        'show_icon_when_text_is_selected',
        false
    );
    const [autoTranslateSelection, setAutoTranslateSelection] = useConfig('auto_translate_selection', false);
    const [autoTranslatePinnedOnly, setAutoTranslatePinnedOnly] = useConfig(
        'auto_translate_selection_pinned_only',
        true
    );
    const [hideDockIcon, setHideDockIcon] = useConfig('hide_dock_icon', true);
    const toastStyle = useToastStyle();
    const { t, i18n } = useTranslation();
    const { setTheme } = useTheme();

    useEffect(() => {
        isEnabled().then((v) => {
            setAutoStart(v);
        });
        invoke('font_list').then((v) => {
            setFontList(v);
        });
        invoke('is_app_store_version').then((v) => {
            setIsAppStore(v);
        });
    }, []);

    return (
        <>
            <Toaster />
            <Card className='mb-[10px]'>
                <CardBody>
                    {!isAppStore && (
                        <div className='config-item'>
                            <h3>{t('config.general.auto_start')}</h3>
                            <Switch
                                isSelected={autoStart}
                                onValueChange={(v) => {
                                    setAutoStart(v);
                                    if (v) {
                                        enable().then(() => {
                                            info('Auto start enabled');
                                        });
                                    } else {
                                        disable().then(() => {
                                            info('Auto start disabled');
                                        });
                                    }
                                }}
                            />
                        </div>
                    )}
                    <div className='config-item'>
                        <h3>{t('config.general.hide_dock_icon')}</h3>
                        {hideDockIcon !== null && (
                            <Switch
                                isSelected={hideDockIcon}
                                onValueChange={(v) => {
                                    setHideDockIcon(v);
                                    toast.success(t('common.need_restart'), {
                                        duration: 1000,
                                        style: toastStyle,
                                    });
                                }}
                            />
                        )}
                    </div>
                    {osType !== 'Linux' && showIconWhenTextIsSelected !== null && !isAppStore && (
                        <div className='config-item'>
                            <div className='flex items-center gap-2'>
                                <h3>{t('config.general.show_icon_when_text_is_selected')}</h3>
                                <Tooltip content={t('config.general.show_icon_when_text_is_selected_tip')}>
                                    <span className='cursor-help text-default-400 text-sm'>?</span>
                                </Tooltip>
                            </div>
                            <Switch
                                isSelected={showIconWhenTextIsSelected}
                                onValueChange={(v) => {
                                    setShowIconWhenTextIsSelected(v);
                                    toast.success(t('common.need_restart'), {
                                        duration: 1000,
                                        style: toastStyle,
                                    });
                                }}
                            />
                        </div>
                    )}
                    {osType !== 'Linux' && !isAppStore && autoTranslateSelection !== null &&
                        autoTranslatePinnedOnly !== null && (
                            <div role='group' aria-labelledby='auto-translate-selection-label'>
                                <div className='config-item'>
                                    <h3 id='auto-translate-selection-label'>
                                        {t('config.general.auto_translate_selection')}
                                    </h3>
                                    <Switch
                                        aria-labelledby='auto-translate-selection-label'
                                        isSelected={autoTranslateSelection}
                                        onValueChange={setAutoTranslateSelection}
                                    />
                                </div>
                                <div className='ml-6 mt-1 mb-2 flex items-center justify-between gap-3 rounded-r-lg border-l-2 border-default-400 bg-default-100 py-2 pl-4 pr-2'>
                                    <span className={autoTranslateSelection ? 'text-sm text-foreground' : 'text-sm text-default-500'}>
                                        {t('config.general.auto_translate_selection_pinned_only')}
                                    </span>
                                    <Switch
                                        size='sm'
                                        aria-label={t('config.general.auto_translate_selection_pinned_only')}
                                        isDisabled={!autoTranslateSelection}
                                        isSelected={autoTranslatePinnedOnly}
                                        onValueChange={setAutoTranslatePinnedOnly}
                                    />
                                </div>
                            </div>
                        )}
                </CardBody>
            </Card>
            <Card className='mb-[10px]'>
                <CardBody>
                    <div className='config-item'>
                        <h3 className='my-auto'>{t('config.general.app_language')}</h3>
                        {appLanguage !== null && (
                            <Dropdown>
                                <DropdownTrigger>
                                    <Button
                                        variant='bordered'
                                        startContent={<span className={`fi fi-${uiLanguage[appLanguage].code}`} />}
                                    >
                                        {uiLanguage[appLanguage].displayName}
                                    </Button>
                                </DropdownTrigger>
                                <DropdownMenu
                                    aria-label='app language'
                                    className='max-h-[40vh] overflow-y-auto'
                                    onAction={(key) => {
                                        setAppLanguage(key);
                                        i18n.changeLanguage(key);
                                        invoke('update_tray', { language: key, copyMode: '' });
                                    }}
                                >
                                    {Object.entries(uiLanguageData).map(([key, lang]) => (
                                        <DropdownItem
                                            key={key}
                                            startContent={<span className={`fi fi-${lang.code}`} />}
                                        >
                                            {lang.displayName}
                                        </DropdownItem>
                                    ))}
                                </DropdownMenu>
                            </Dropdown>
                        )}
                    </div>
                    <div className='config-item'>
                        <h3 className='my-auto'>{t('config.general.app_theme')}</h3>
                        {appTheme !== null && (
                            <Dropdown>
                                <DropdownTrigger>
                                    <Button variant='bordered'>{t(`config.general.theme.${appTheme}`)}</Button>
                                </DropdownTrigger>
                                <DropdownMenu
                                    aria-label='app theme'
                                    onAction={(key) => {
                                        setAppTheme(key);
                                        if (key !== 'system') {
                                            setTheme(key);
                                        } else {
                                            if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
                                                setTheme('dark');
                                            } else {
                                                setTheme('light');
                                            }
                                            window
                                                .matchMedia('(prefers-color-scheme: dark)')
                                                .addEventListener('change', (e) => {
                                                    if (e.matches) {
                                                        setTheme('dark');
                                                    } else {
                                                        setTheme('light');
                                                    }
                                                });
                                        }
                                    }}
                                >
                                    <DropdownItem key='system'>{t('config.general.theme.system')}</DropdownItem>
                                    <DropdownItem key='light'>{t('config.general.theme.light')}</DropdownItem>
                                    <DropdownItem key='dark'>{t('config.general.theme.dark')}</DropdownItem>
                                </DropdownMenu>
                            </Dropdown>
                        )}
                    </div>
                    <div className='config-item'>
                        <h3 className='my-auto'>{t('config.general.app_font')}</h3>
                        {appFont !== null && fontList !== null && (
                            <Dropdown>
                                <DropdownTrigger>
                                    <Button
                                        variant='bordered'
                                        style={{
                                            fontFamily: appFont === 'default' ? 'sans-serif' : appFont,
                                        }}
                                    >
                                        {appFont === 'default' ? t('config.general.default_font') : appFont}
                                    </Button>
                                </DropdownTrigger>
                                <DropdownMenu
                                    aria-label='app font'
                                    className='max-h-[50vh] overflow-y-auto'
                                    onAction={(key) => {
                                        document.documentElement.style.fontFamily = `"${
                                            key === 'default' ? 'sans-serif' : key
                                        }","${appFallbackFont === 'default' ? 'sans-serif' : appFallbackFont}"`;
                                        setAppFont(key);
                                    }}
                                >
                                    <DropdownItem
                                        style={{ fontFamily: 'sans-serif' }}
                                        key='default'
                                    >
                                        {t('config.general.default_font')}
                                    </DropdownItem>
                                    {fontList.map((x) => {
                                        return (
                                            <DropdownItem
                                                style={{ fontFamily: x }}
                                                key={x}
                                            >
                                                {x}
                                            </DropdownItem>
                                        );
                                    })}
                                </DropdownMenu>
                            </Dropdown>
                        )}
                    </div>
                    <div className='config-item'>
                        <h3 className='my-auto'>{t('config.general.app_fallback_font')}</h3>
                        {appFallbackFont !== null && fontList !== null && (
                            <Dropdown>
                                <DropdownTrigger>
                                    <Button
                                        variant='bordered'
                                        style={{
                                            fontFamily: appFallbackFont === 'default' ? 'sans-serif' : appFallbackFont,
                                        }}
                                    >
                                        {appFallbackFont === 'default'
                                            ? t('config.general.default_font')
                                            : appFallbackFont}
                                    </Button>
                                </DropdownTrigger>
                                <DropdownMenu
                                    aria-label='app font'
                                    className='max-h-[50vh] overflow-y-auto'
                                    onAction={(key) => {
                                        document.documentElement.style.fontFamily = `"${
                                            appFont === 'default' ? 'sans-serif' : appFont
                                        }","${key === 'default' ? 'sans-serif' : key}"`;
                                        setAppFallbackFont(key);
                                    }}
                                >
                                    <DropdownItem
                                        style={{ fontFamily: 'sans-serif' }}
                                        key='default'
                                    >
                                        {t('config.general.default_font')}
                                    </DropdownItem>
                                    {fontList.map((x) => {
                                        return (
                                            <DropdownItem
                                                style={{ fontFamily: x }}
                                                key={x}
                                            >
                                                {x}
                                            </DropdownItem>
                                        );
                                    })}
                                </DropdownMenu>
                            </Dropdown>
                        )}
                    </div>
                    <div className='config-item'>
                        <h3 className='my-auto mx-0'>{t('config.general.font_size.title')}</h3>
                        {appFontSize !== null && (
                            <Dropdown>
                                <DropdownTrigger>
                                    <Button variant='bordered'>{t(`config.general.font_size.${appFontSize}`)}</Button>
                                </DropdownTrigger>
                                <DropdownMenu
                                    aria-label='window position'
                                    className='max-h-[50vh] overflow-y-auto'
                                    onAction={(key) => {
                                        document.documentElement.style.fontSize = `${key}px`;
                                        setAppFontSize(key);
                                    }}
                                >
                                    <DropdownItem key={10}>{t(`config.general.font_size.10`)}</DropdownItem>
                                    <DropdownItem key={12}>{t(`config.general.font_size.12`)}</DropdownItem>
                                    <DropdownItem key={14}>{t(`config.general.font_size.14`)}</DropdownItem>
                                    <DropdownItem key={16}>{t(`config.general.font_size.16`)}</DropdownItem>
                                    <DropdownItem key={18}>{t(`config.general.font_size.18`)}</DropdownItem>
                                    <DropdownItem key={20}>{t(`config.general.font_size.20`)}</DropdownItem>
                                    <DropdownItem key={24}>{t(`config.general.font_size.24`)}</DropdownItem>
                                </DropdownMenu>
                            </Dropdown>
                        )}
                    </div>
                    <div className={`config-item ${osType === 'Linux' && 'hidden'}`}>
                        <h3 className='my-auto'>{t('config.general.tray_click_event')}</h3>
                        {trayClickEvent !== null && (
                            <Dropdown>
                                <DropdownTrigger>
                                    <Button variant='bordered'>{t(`config.general.event.${trayClickEvent}`)}</Button>
                                </DropdownTrigger>
                                <DropdownMenu
                                    aria-label='tray click event'
                                    onAction={(key) => {
                                        setTrayClickEvent(key);
                                    }}
                                >
                                    <DropdownItem key='config'>{t('config.general.event.config')}</DropdownItem>
                                    <DropdownItem key='translate'>{t('config.general.event.translate')}</DropdownItem>
                                    <DropdownItem key='ocr_recognize'>
                                        {t('config.general.event.ocr_recognize')}
                                    </DropdownItem>
                                    <DropdownItem key='ocr_translate'>
                                        {t('config.general.event.ocr_translate')}
                                    </DropdownItem>
                                    <DropdownItem key='disable'>{t('config.general.event.disable')}</DropdownItem>
                                </DropdownMenu>
                            </Dropdown>
                        )}
                    </div>
                    <div className={`config-item ${osType === 'Darwin' && 'hidden'}`}>
                        <h3>{t('config.general.transparent')}</h3>
                        {transparent !== null && (
                            <Switch
                                isSelected={transparent}
                                onValueChange={(v) => {
                                    setTransparent(v);
                                }}
                            />
                        )}
                    </div>
                </CardBody>
            </Card>
        </>
    );
}
