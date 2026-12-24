const normalizeIndexOptions = (options = {}) => ({
  unique: options.unique === true,
  sparse: options.sparse === true,
  expireAfterSeconds: options.expireAfterSeconds ?? null,
  partialFilterExpression: options.partialFilterExpression ?? null,
});

const areEqual = (left, right) => JSON.stringify(left) === JSON.stringify(right);

const getNativeCollection = (model) => {
  const collection = model.collection.collection;

  if (!collection) {
    throw new Error(`Native MongoDB collection is unavailable for model "${model.modelName}"`);
  }

  return collection;
};

const readIndexes = async (collection) => {
  try {
    return await collection.listIndexes().toArray();
  } catch (error) {
    if (error.code === 26 || error.codeName === 'NamespaceNotFound') {
      return [];
    }

    throw error;
  }
};

export const ensureIndex = async (model, keys, options) => {
  const collection = getNativeCollection(model);
  const indexes = await readIndexes(collection);

  const existing = indexes.find((index) => areEqual(index.key, keys));

  if (existing) {
    const actualOptions = normalizeIndexOptions(existing);
    const expectedOptions = normalizeIndexOptions(options);

    if (!areEqual(actualOptions, expectedOptions)) {
      throw new Error(
        [
          `Index conflict in collection "${collection.collectionName}".`,
          `Index name: "${existing.name}".`,
          `Keys: ${JSON.stringify(keys)}.`,
          `Actual options: ${JSON.stringify(actualOptions)}.`,
          `Expected options: ${JSON.stringify(expectedOptions)}.`,
        ].join(' '),
      );
    }

    return existing.name;
  }

  return collection.createIndex(keys, options);
};

export const assertIndex = async (model, keys, options) => {
  const collection = getNativeCollection(model);
  const indexes = await readIndexes(collection);

  const existing = indexes.find((index) => areEqual(index.key, keys));

  if (!existing) {
    throw new Error(
      `Required index is missing in "${collection.collectionName}": ${JSON.stringify(keys)}`,
    );
  }

  const actualOptions = normalizeIndexOptions(existing);
  const expectedOptions = normalizeIndexOptions(options);

  if (!areEqual(actualOptions, expectedOptions)) {
    throw new Error(
      [
        `Invalid index configuration in "${collection.collectionName}".`,
        `Index: "${existing.name}".`,
        `Actual: ${JSON.stringify(actualOptions)}.`,
        `Expected: ${JSON.stringify(expectedOptions)}.`,
      ].join(' '),
    );
  }

  return existing.name;
};
