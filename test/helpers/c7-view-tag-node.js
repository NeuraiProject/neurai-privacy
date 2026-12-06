// A Node worker that matches view tags for the C7 scanner, as c7-view-tag-worker.js does in a browser.
import { parentPort } from 'node:worker_threads';
import { serveC7ViewTags } from '../../src/c7-view-tags.js';
serveC7ViewTags(parentPort);
