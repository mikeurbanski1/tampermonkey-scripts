import $ from 'jquery';

import { SettingsManager } from './SettingsManager';
import { updaters } from './updaters';

const ready = () => {
    const settingsManager = SettingsManager.getInstance();
    const settings = settingsManager.getSettings();

    updaters.forEach((updater) => {
        if (updater.shouldRun(settings)) {
            updater.firstRun(settings);
        }
    });
};

(function () {
    'use strict';

    $(ready);
})();
