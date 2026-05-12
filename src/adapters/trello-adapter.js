const { getTrelloClient, execute } = require('../clients/trello-client');
const logger = require('../utils/logger');
const { handleError } = require('../utils/errors');
const { withRetry } = require('../utils/retry');
const { apiCallDuration, apiCallErrors } = require('../utils/metrics');
const { maxRetries, timeoutMs } = require('../config/env');

async function getBoardStatus(boardId) {
  if (!boardId) {
    throw new Error('boardId is required');
  }

  const startTime = Date.now();
  const context = { boardId, service: 'trello', endpoint: 'getBoardStatus' };

  try {
    logger.info(`Fetching status for Trello board: ${boardId}`);

    const result = await withRetry(async () => {
      const response = await execute(async () => {
        const trello = getTrelloClient();
        return await trello.get(`/boards/${boardId}/lists`, {
          params: {
            cards: 'open',
            card_fields: 'name,desc,labels,due',
          }
        });
      });

      return response.data.map(list => ({
        listName: list.name,
        listId: list.id,
        cards: list.cards.map(card => ({
          id: card.id,
          name: card.name,
          description: card.desc,
          labels: card.labels.map(l => l.name),
          due: card.due,
        })),
      }));
    }, { maxRetries, timeoutMs });

    const duration = Date.now() - startTime;
    apiCallDuration.labels('trello', 'getBoardStatus', 'success').observe(duration / 1000);
    return result;
  } catch (error) {
    const duration = Date.now() - startTime;
    apiCallDuration.labels('trello', 'getBoardStatus', 'error').observe(duration / 1000);
    apiCallErrors.labels('trello', 'getBoardStatus', error.name).inc();
    handleError(error, context);
    throw error;
  }
}

async function createCard(listId, name, desc) {
  if (!listId || !name) {
    throw new Error('listId and name are required');
  }

  const startTime = Date.now();
  const context = { listId, name, service: 'trello', endpoint: 'createCard' };

  try {
    logger.info(`Creating Trello card in list: ${listId}`);

    const result = await withRetry(async () => {
      const response = await execute(async () => {
        const trello = getTrelloClient();
        return await trello.post('/cards', null, {
          params: {
            idList: listId,
            name,
            desc,
          }
        });
      });

      return {
        id: response.data.id,
        name: response.data.name,
        url: response.data.shortUrl,
      };
    }, { maxRetries, timeoutMs });

    const duration = Date.now() - startTime;
    apiCallDuration.labels('trello', 'createCard', 'success').observe(duration / 1000);
    return result;
  } catch (error) {
    const duration = Date.now() - startTime;
    apiCallDuration.labels('trello', 'createCard', 'error').observe(duration / 1000);
    apiCallErrors.labels('trello', 'createCard', error.name).inc();
    handleError(error, context);
    throw error;
  }
}

module.exports = {
  getBoardStatus,
  createCard,
};
