import $ from 'jquery';

import { Settings, SpoilerMode } from '../models';
import { AbstractUpdater } from './AbstractUpdater';

const pathRegexes = {
    raceOverview: /\/race\/[\w-]+\/\d+/,
    raceResult: /\/race\/[\w-]+\/\d+\/\w+/,
    raceTopLevel: /\/race\/[\w-]+/,
    raceResultsSummary: /\/race\/[\w-]+\/\d+\/results(\/start)?/,
};

export class RaceResultsUpdater extends AbstractUpdater {
    constructor() {
        super({ name: 'RaceResultsUpdater', order: 11 });
    }

    public shouldRun(settings: Settings): boolean {
        return settings.spoilerMode === SpoilerMode.Hide && !window.location.pathname.endsWith('/startlist') && Object.values(pathRegexes).some((regex) => regex.test(window.location.pathname));
    }

    public run(settings: Settings): void {
        Object.entries(pathRegexes).forEach(([key, regex]) => {
            if (regex.test(window.location.pathname)) {
                console.log(`Running ${key} updater`);
                switch (key) {
                    case 'raceOverview':
                        this.raceOverview(settings);
                        break;
                    case 'raceResult':
                        this.raceResult(settings);
                        break;
                    case 'raceTopLevel':
                        this.raceTopLevel(settings);
                        break;
                    case 'raceResultsSummary':
                        this.raceResultsSummary(settings);
                        break;
                    default:
                        console.warn(`No mapping for ${key} found`);
                        break;
                }
            }
        });
    }

    private raceTopLevel(_: Settings): void {
        $('h4').each((_, header) => {
            const text = $(header).text();
            console.log(text);
            if (text === 'Last winners' || text === 'Most wins' || text === 'Most stage wins') {
                $('li', $(header).next()).each((_, li) => {
                    const children = $(li).children();
                    if (text === 'Last winners') {
                        children.eq(2).text('Spoiler removed');
                    } else {
                        // this is 'most wins' - remove the values as well
                        children.eq(1).text('Spoiler removed');
                        children.eq(2).text('Spoiler removed');
                    }
                });
            }
        });
    }

    private raceResult(_: Settings, tag = 'table'): void {
        // could also check the page breadcrumbs header if this does not work
        const isOneDayRace = window.location.pathname.endsWith('result');

        $('table.results').text('Spoilers removed');

        // replace the sensitive race information only
        $('ul.infolist')
            .children('li')
            .each((_, li) => {
                const firstChild = $(li).children(':first');
                const text = firstChild.text().toLowerCase();
                if (text.includes('won') || text.includes('winner')) {
                    $(firstChild).next().text('Spoilers removed');
                }
            });

        $('.mt10 h3').each((_, h3) => {
            const text = $(h3).text();
            // the actual header has a trailing space, don't want it to break if they fix it
            if (text.startsWith('Finish photo')) {
                this.replaceSpoilerBody(h3);
            }
        });

        $('h4').each((_, header) => {
            const text = $(header).text().trim();
            if (text === 'Race information') {
                const infoList = $(header).next('ul');
                infoList.children('li').each((_, li) => {
                    const values = $(li).children('div');
                    if (values.length < 2) {
                        return;
                    }

                    const label = values.eq(0).text().trim().toLowerCase();
                    if (label.includes('won')) {
                        values.eq(1).text('Spoiler removed');
                    }
                });
            } else if (text === 'Story of the day' || text === 'Key events') {
                $(header).next().text('Spoiler removed');
            }
        });
    }

    private raceOverview(_: Settings): void {
        $('h4').each((_, h) => {
            const text = $(h).text();
            console.log(text);
            if (text.startsWith('Result') || text === 'Stage winners') {
                this.replaceSpoilerBody(h);
            }
        });
    }

    private raceResultsSummary(_: Settings): void {
        $('h2').each((_, h2) => {
            if ($(h2).text().trim() === 'Winners and leaders') {
                // it goes:
                // h2
                // div
                //      div
                //          table
                //      div
                //          h4
                //          table
                // the tables are similar but have different columns to clear
                $(h2)
                    .next()
                    .find('table')
                    .each((index, table) => {
                        if (index === 0) {
                            // this is the winners table, clear the winner column
                            $(table)
                                .find('tbody tr')
                                .each((_, tr) => {
                                    const children = $(tr).children();
                                    if (children.length >= 5) {
                                        children.eq(3).text('Spoiler removed');
                                        children.eq(4).text('Spoiler removed');
                                    }
                                });
                        } else if (index === 1) {
                            $(table)
                                .find('tbody tr')
                                .each((_, tr) => {
                                    const children = $(tr).children();
                                    if (children.length >= 5) {
                                        children.eq(1).text('Spoiler removed');
                                        children.eq(2).text('Spoiler removed');
                                        children.eq(3).text('Spoiler removed');
                                        children.eq(4).text('Spoiler removed');
                                    }
                                });
                        }
                    });
            }
        });
    }

    private replaceSpoilerBody(header: HTMLElement): void {
        $(header).next().text('Spoilers removed');
    }
}
