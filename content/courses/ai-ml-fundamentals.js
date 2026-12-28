// Original LearnLoop lesson text. Terminology follows the Google Machine Learning glossary.
export default {
  id: 'ai-ml-fundamentals',
  title: 'AI & Machine Learning Fundamentals',
  category: 'AI & Data',
  level: 'Beginner',
  version: 1,
  thumbnail: '/thumbnails/ml.svg',
  summary: 'Understand what machine learning is, how models learn from data and how they are tested.',
  description:
    'You will separate artificial intelligence from machine learning, compare supervised and unsupervised learning, and see why a model must be tested on data it has never seen. By the end you can describe a simple ML project and spot an evaluation that is too good to be true.',
  audience: 'Learners who want the concepts before writing any model code.',
  prerequisites: 'Comfort with percentages and simple tables. No programming or calculus is required.',
  outcomes: [
    'Explain how AI and machine learning are related',
    'Decide whether a problem is supervised or unsupervised',
    'Split data into training, validation and test sets',
    'Recognise overfitting and data leakage',
  ],
  source: { name: 'LearnLoop original content', reference: 'https://developers.google.com/machine-learning/glossary', licence: 'Original content' },
  lessons: [
    {
      id: 'ml-01',
      title: 'AI and machine learning',
      minutes: 10,
      objective: 'Explain the difference between rule-based AI and systems that learn from data.',
      sections: [
        {
          heading: 'A broad field and one approach inside it',
          blocks: [
            { type: 'p', text: 'Artificial intelligence is the broad goal of building systems that carry out tasks we associate with intelligence, such as understanding language, planning a route or recognising objects. Machine learning is one way to reach that goal: instead of writing every rule by hand, you give a program examples and let it find the pattern.' },
            { type: 'flow', label: 'How the fields nest, from broadest to narrowest', steps: ['Artificial intelligence', 'Machine learning', 'Deep learning'] },
          ],
        },
        {
          heading: 'Rules compared with learning',
          blocks: [
            { type: 'p', text: 'Imagine a spam filter. A rule-based filter might block any message containing the words "free prize". It is easy to understand, but senders quickly change their wording. A learned filter studies thousands of messages already marked as spam or not spam and weighs many clues together.' },
            { type: 'table', head: ['', 'Rule-based', 'Machine learning'], rows: [['Behaviour comes from', 'Rules a person writes', 'Patterns found in examples'], ['Improves by', 'Editing the rules', 'Training on better data'], ['Good fit when', 'Logic is clear and stable', 'Patterns are hard to describe']] },
          ],
        },
        {
          heading: 'What a model is',
          blocks: [
            { type: 'p', text: 'A model is the result of training: a set of learned numbers together with a method for using them. Given a new input it produces a prediction. A prediction is an estimate, not a fact, and it can be wrong.' },
            { type: 'note', text: 'Do not use machine learning when a short, exact rule solves the problem. Calculating tax from a published table needs no model.' },
          ],
        },
      ],
      takeaways: [
        'Machine learning is a subset of AI.',
        'A model learns patterns from examples and makes predictions.',
        'Predictions carry uncertainty and need checking.',
      ],
      terms: ['artificial intelligence', 'machine learning', 'model', 'prediction'],
      quiz: [
        { q: 'Which statement is correct?', options: ['AI is a kind of machine learning', 'Machine learning is one approach within AI', 'They mean exactly the same', 'They are unrelated'], answer: 1, why: 'AI is the wider field. Machine learning is one set of techniques inside it.' },
        { q: 'Which task is better solved with a written rule than with ML?', options: ['Recognising handwriting', 'Checking whether a number is even', 'Detecting spam', 'Suggesting films'], answer: 1, why: 'Evenness has an exact, permanent rule: the remainder after dividing by 2 is zero.' },
        { q: 'What does a trained model give for a new input?', options: ['A guaranteed fact', 'A new rule book', 'A prediction', 'The original training data'], answer: 2, why: 'A model estimates an output, and that estimate can be wrong.' },
      ],
    },
    {
      id: 'ml-02',
      title: 'Supervised and unsupervised learning',
      minutes: 14,
      objective: 'Tell labelled from unlabelled problems and name the common task types.',
      sections: [
        {
          heading: 'Features and labels',
          blocks: [
            { type: 'p', text: 'Each example in a dataset is described by features, the inputs the model can look at. A label is the answer you want the model to predict. For house prices, the area and number of rooms are features and the sale price is the label.' },
            { type: 'table', head: ['Area (sq m)', 'Rooms', 'Price (label)'], rows: [['55', '2', '48 lakh'], ['80', '3', '72 lakh'], ['120', '4', '110 lakh']] },
          ],
        },
        {
          heading: 'Supervised learning',
          blocks: [
            { type: 'p', text: 'In supervised learning every training example has a label. The model learns to map features to that label. There are two common kinds of task.' },
            { type: 'list', items: ['Classification predicts a category, such as spam or not spam.', 'Regression predicts a number, such as a price or a temperature.'] },
          ],
        },
        {
          heading: 'Unsupervised learning',
          blocks: [
            { type: 'p', text: 'In unsupervised learning there are no labels. The algorithm looks for structure in the data itself. Clustering groups similar items, for example grouping customers by buying habits. A person still has to interpret what each group means.' },
            { type: 'note', text: 'A useful first question for any problem: do I have past examples with the right answer attached?' },
          ],
        },
      ],
      takeaways: [
        'Features are inputs; labels are the answers to predict.',
        'Classification predicts categories and regression predicts numbers.',
        'Clustering finds groups without labels.',
      ],
      terms: ['feature', 'label', 'classification', 'regression', 'clustering'],
      quiz: [
        { q: 'Predicting tomorrow\'s temperature from past labelled readings is:', options: ['Clustering', 'Regression', 'Classification', 'Not machine learning'], answer: 1, why: 'The output is a number and past answers are available, so this is supervised regression.' },
        { q: 'Grouping news articles by similarity with no predefined topics is:', options: ['Regression', 'Supervised classification', 'Clustering', 'Data leakage'], answer: 2, why: 'There are no labels; the algorithm finds groups on its own.' },
        { q: 'In a house price model, the sale price is the:', options: ['Feature', 'Label', 'Cluster', 'Test set'], answer: 1, why: 'The value being predicted is the label.' },
      ],
    },
    {
      id: 'ml-03',
      title: 'Training and testing data',
      minutes: 14,
      objective: 'Evaluate a model fairly and recognise overfitting and leakage.',
      sections: [
        {
          heading: 'Why hold data back',
          blocks: [
            { type: 'p', text: 'A student who has seen the exam answers in advance can score full marks without understanding anything. A model is the same. To learn how it will behave on new data, you must test it on examples it did not train on.' },
            { type: 'table', head: ['Split', 'Used for', 'A common share'], rows: [['Training', 'Fitting the model', '70%'], ['Validation', 'Comparing settings and choosing a model', '15%'], ['Test', 'One final, honest measurement', '15%']] },
          ],
        },
        {
          heading: 'Overfitting',
          blocks: [
            { type: 'p', text: 'A model overfits when it memorises details and noise in the training data. The sign is a large gap: very high accuracy on training data and much lower accuracy on new data. More data, a simpler model or regularisation can help.' },
            { type: 'flow', label: 'A basic evaluation workflow', steps: ['Collect data', 'Split', 'Train', 'Validate', 'Test once'] },
          ],
        },
        {
          heading: 'Data leakage',
          blocks: [
            { type: 'p', text: 'Leakage happens when information that would not be available at prediction time slips into training. Examples include the same record appearing in both training and test sets, or a feature that is only recorded after the outcome is known. Results look excellent and then collapse in real use.' },
            { type: 'note', text: 'Accuracy alone can mislead. If 99 of 100 transactions are genuine, a model that always says "genuine" is 99% accurate and catches no fraud.' },
          ],
        },
      ],
      takeaways: [
        'Always evaluate on data the model has not seen.',
        'A big gap between training and test results suggests overfitting.',
        'Remove duplicates and after-the-fact features to prevent leakage.',
      ],
      terms: ['training set', 'validation set', 'test set', 'overfitting', 'data leakage'],
      quiz: [
        { q: 'Training accuracy is 99% and test accuracy is 61%. The most likely problem is:', options: ['Overfitting', 'Too much test data', 'Perfect generalisation', 'A slow computer'], answer: 0, why: 'The model learned the training set in detail but does not carry that over to new data.' },
        { q: 'What is the test set for?', options: ['Fitting the model', 'A final unbiased measurement', 'Creating labels', 'Storing errors'], answer: 1, why: 'The test set is kept aside so the final score reflects unseen data.' },
        { q: 'Which is an example of data leakage?', options: ['Removing duplicate rows', 'The same record in both training and test sets', 'Using a validation set', 'Training twice'], answer: 1, why: 'The model has already seen that record, so the test score is inflated.' },
      ],
    },
  ],
};
