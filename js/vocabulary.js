// vocabulary.js - Academic vocabulary database for treasure chests

export const VOCABULARY = [
  // TIER 1 - Connectors and basic academic words
  {
    id: 'v_001',
    word: 'thus',
    pronunciation: '/ðʌs/',
    partOfSpeech: 'adverb',
    definition: 'as a result or consequence of this; therefore',
    examples: [
      'The model failed to converge; thus, we adjusted the learning rate.',
      'The data was insufficient, thus requiring additional collection.'
    ],
    tier: 1,
    category: 'connector'
  },
  {
    id: 'v_002',
    word: 'nevertheless',
    pronunciation: '/ˌnevərðəˈles/',
    partOfSpeech: 'adverb',
    definition: 'in spite of that; notwithstanding; all the same',
    examples: [
      'The results were inconclusive. Nevertheless, they suggest a promising direction.',
      'The approach has limitations; nevertheless, it outperforms existing methods.'
    ],
    tier: 1,
    category: 'connector'
  },
  {
    id: 'v_003',
    word: 'moreover',
    pronunciation: '/mɔːrˈoʊvər/',
    partOfSpeech: 'adverb',
    definition: 'as a further matter; besides',
    examples: [
      'The method is efficient. Moreover, it is easily parallelizable.',
      'The results support our hypothesis; moreover, they reveal unexpected patterns.'
    ],
    tier: 1,
    category: 'connector'
  },
  {
    id: 'v_004',
    word: 'furthermore',
    pronunciation: '/ˌfɜːrðərˈmɔːr/',
    partOfSpeech: 'adverb',
    definition: 'in addition; besides',
    examples: [
      'The algorithm is fast. Furthermore, it uses minimal memory.',
      'We validated our model on multiple datasets; furthermore, we conducted ablation studies.'
    ],
    tier: 1,
    category: 'connector'
  },
  {
    id: 'v_005',
    word: 'consequently',
    pronunciation: '/ˈkɒnsɪkwəntli/',
    partOfSpeech: 'adverb',
    definition: 'as a result',
    examples: [
      'The sample size was small; consequently, the results lack statistical power.',
      'Training was unstable, and consequently, the model failed to generalize.'
    ],
    tier: 1,
    category: 'connector'
  },

  // TIER 2 - Power verbs and intermediate words
  {
    id: 'v_020',
    word: 'corroborate',
    pronunciation: '/kəˈrɒbəreɪt/',
    partOfSpeech: 'verb',
    definition: 'to confirm or give support to a statement, theory, or finding',
    examples: [
      'These findings corroborate previous studies on neural scaling laws.',
      'Further experiments corroborate the theoretical predictions.'
    ],
    tier: 2,
    category: 'verb'
  },
  {
    id: 'v_021',
    word: 'elucidate',
    pronunciation: '/ɪˈluːsɪdeɪt/',
    partOfSpeech: 'verb',
    definition: 'to make clear; explain',
    examples: [
      'This section elucidates the mathematical foundations of our approach.',
      'We aim to elucidate the mechanisms underlying emergent behavior.'
    ],
    tier: 2,
    category: 'verb'
  },
  {
    id: 'v_022',
    word: 'mitigate',
    pronunciation: '/ˈmɪtɪɡeɪt/',
    partOfSpeech: 'verb',
    definition: 'to make less severe, serious, or painful',
    examples: [
      'Dropout regularization mitigates overfitting in deep networks.',
      'Several strategies were employed to mitigate selection bias.'
    ],
    tier: 2,
    category: 'verb'
  },
  {
    id: 'v_023',
    word: 'delineate',
    pronunciation: '/dɪˈlɪnieɪt/',
    partOfSpeech: 'verb',
    definition: 'to describe or portray precisely; to indicate the boundaries of',
    examples: [
      'We delineate the scope of our contribution in Section 2.',
      'The paper delineates three distinct approaches to the problem.'
    ],
    tier: 2,
    category: 'verb'
  },
  {
    id: 'v_024',
    word: 'ascertain',
    pronunciation: '/ˌæsərˈteɪn/',
    partOfSpeech: 'verb',
    definition: 'to find out for certain; make sure of',
    examples: [
      'We sought to ascertain whether the effect persists across domains.',
      'Further analysis is needed to ascertain the source of variance.'
    ],
    tier: 2,
    category: 'verb'
  },
  {
    id: 'v_025',
    word: 'postulate',
    pronunciation: '/ˈpɒstjʊleɪt/',
    partOfSpeech: 'verb',
    definition: 'to suggest or assume the existence, fact, or truth of something as a basis for reasoning',
    examples: [
      'We postulate that attention mechanisms encode semantic similarity.',
      'Einstein postulated that the speed of light is constant in all reference frames.'
    ],
    tier: 2,
    category: 'verb'
  },

  // TIER 2 - Adjectives
  {
    id: 'v_030',
    word: 'salient',
    pronunciation: '/ˈseɪliənt/',
    partOfSpeech: 'adjective',
    definition: 'most noticeable or important',
    examples: [
      'The salient features of our approach are efficiency and scalability.',
      'We highlight the salient differences between methods in Table 2.'
    ],
    tier: 2,
    category: 'adjective'
  },
  {
    id: 'v_031',
    word: 'nascent',
    pronunciation: '/ˈneɪsənt/',
    partOfSpeech: 'adjective',
    definition: 'just beginning to develop',
    examples: [
      'The nascent field of quantum machine learning shows promise.',
      'These nascent techniques require further investigation.'
    ],
    tier: 2,
    category: 'adjective'
  },
  {
    id: 'v_032',
    word: 'ubiquitous',
    pronunciation: '/juːˈbɪkwɪtəs/',
    partOfSpeech: 'adjective',
    definition: 'present, appearing, or found everywhere',
    examples: [
      'Attention mechanisms have become ubiquitous in NLP.',
      'The ubiquitous use of batch normalization has transformed deep learning.'
    ],
    tier: 2,
    category: 'adjective'
  },
  {
    id: 'v_033',
    word: 'tractable',
    pronunciation: '/ˈtræktəbl/',
    partOfSpeech: 'adjective',
    definition: 'easy to deal with, manage, or solve',
    examples: [
      'We reduce the problem to a tractable optimization objective.',
      'While the general case is NP-hard, several tractable special cases exist.'
    ],
    tier: 2,
    category: 'adjective'
  },
  {
    id: 'v_034',
    word: 'germane',
    pronunciation: '/dʒərˈmeɪn/',
    partOfSpeech: 'adjective',
    definition: 'relevant to a subject under consideration',
    examples: [
      'We discuss related work germane to our contribution.',
      'Only experiments germane to our hypothesis are reported here.'
    ],
    tier: 2,
    category: 'adjective'
  },

  // TIER 3 - Advanced academic vocabulary
  {
    id: 'v_040',
    word: 'obviate',
    pronunciation: '/ˈɒbvieɪt/',
    partOfSpeech: 'verb',
    definition: 'to remove a need or difficulty; prevent or avoid',
    examples: [
      'This approach obviates the need for manual feature engineering.',
      'Pre-training obviates the cold-start problem in few-shot learning.'
    ],
    tier: 3,
    category: 'verb'
  },
  {
    id: 'v_041',
    word: 'subsume',
    pronunciation: '/səbˈsjuːm/',
    partOfSpeech: 'verb',
    definition: 'to include or absorb in something else',
    examples: [
      'Our framework subsumes several existing methods as special cases.',
      'The general theory subsumes both classical and quantum mechanics.'
    ],
    tier: 3,
    category: 'verb'
  },
  {
    id: 'v_042',
    word: 'notwithstanding',
    pronunciation: '/ˌnɒtwɪθˈstændɪŋ/',
    partOfSpeech: 'preposition',
    definition: 'in spite of; despite',
    examples: [
      'Notwithstanding these limitations, our results demonstrate clear improvements.',
      'The model performs well notwithstanding the noisy training data.'
    ],
    tier: 3,
    category: 'connector'
  },
  {
    id: 'v_043',
    word: 'albeit',
    pronunciation: '/ɔːlˈbiːɪt/',
    partOfSpeech: 'conjunction',
    definition: 'although; even though',
    examples: [
      'The results are promising, albeit preliminary.',
      'We achieve state-of-the-art performance, albeit with increased computational cost.'
    ],
    tier: 3,
    category: 'connector'
  },
  {
    id: 'v_044',
    word: 'hitherto',
    pronunciation: '/ˌhɪðəˈtuː/',
    partOfSpeech: 'adverb',
    definition: 'until now or until the point in time under discussion',
    examples: [
      'This explains hitherto unexplained phenomena in the data.',
      'We address a hitherto overlooked aspect of the problem.'
    ],
    tier: 3,
    category: 'connector'
  },
  {
    id: 'v_045',
    word: 'whereby',
    pronunciation: '/weəˈbaɪ/',
    partOfSpeech: 'adverb',
    definition: 'by which; by means of which',
    examples: [
      'We propose a mechanism whereby attention weights are dynamically adjusted.',
      'This creates a feedback loop whereby errors propagate through the system.'
    ],
    tier: 3,
    category: 'connector'
  },
  {
    id: 'v_046',
    word: 'seminal',
    pronunciation: '/ˈsemɪnl/',
    partOfSpeech: 'adjective',
    definition: 'strongly influencing later developments; highly original and influential',
    examples: [
      'The seminal work of Vaswani et al. introduced the Transformer architecture.',
      'This seminal paper established the foundations of information theory.'
    ],
    tier: 3,
    category: 'adjective'
  },
  {
    id: 'v_047',
    word: 'pivotal',
    pronunciation: '/ˈpɪvətl/',
    partOfSpeech: 'adjective',
    definition: 'of crucial importance in relation to the development of something',
    examples: [
      'The attention mechanism plays a pivotal role in model performance.',
      'This pivotal observation led us to reformulate the problem.'
    ],
    tier: 3,
    category: 'adjective'
  },
  {
    id: 'v_048',
    word: 'commensurate',
    pronunciation: '/kəˈmenʃərət/',
    partOfSpeech: 'adjective',
    definition: 'corresponding in size or degree; in proportion',
    examples: [
      'Performance improvements are commensurate with model size.',
      'The computational cost is commensurate with the quality of results.'
    ],
    tier: 3,
    category: 'adjective'
  },

  // TIER 4 - Rare academic phrases and words
  {
    id: 'v_060',
    word: 'insofar as',
    pronunciation: '/ɪnsoʊˈfɑːr æz/',
    partOfSpeech: 'phrase',
    definition: 'to the extent that',
    examples: [
      'The analysis is valid insofar as the assumptions hold.',
      'Insofar as the data permits, we draw the following conclusions.'
    ],
    tier: 4,
    category: 'phrase'
  },
  {
    id: 'v_061',
    word: 'it bears mentioning',
    pronunciation: null,
    partOfSpeech: 'phrase',
    definition: 'it is worth noting; it should be pointed out',
    examples: [
      'It bears mentioning that our approach requires no labeled data.',
      'It bears mentioning that these results were replicated across three institutions.'
    ],
    tier: 4,
    category: 'phrase'
  },
  {
    id: 'v_062',
    word: 'it stands to reason',
    pronunciation: null,
    partOfSpeech: 'phrase',
    definition: 'it is logical to assume; it makes sense that',
    examples: [
      'It stands to reason that larger models would exhibit emergent capabilities.',
      'It stands to reason that pre-training improves downstream performance.'
    ],
    tier: 4,
    category: 'phrase'
  },
  {
    id: 'v_063',
    word: 'by the same token',
    pronunciation: null,
    partOfSpeech: 'phrase',
    definition: 'in the same way; for the same reason',
    examples: [
      'The method is efficient; by the same token, it sacrifices some accuracy.',
      'By the same token, we expect the approach to generalize to other domains.'
    ],
    tier: 4,
    category: 'phrase'
  },
  {
    id: 'v_064',
    word: 'apropos',
    pronunciation: '/ˌæprəˈpoʊ/',
    partOfSpeech: 'adjective',
    definition: 'very appropriate to a particular situation; with reference to',
    examples: [
      'Apropos of nothing, the model began generating coherent text.',
      'Several apropos observations emerged from our analysis.'
    ],
    tier: 4,
    category: 'adjective'
  },
  {
    id: 'v_065',
    word: 'per se',
    pronunciation: '/pɜːr ˈseɪ/',
    partOfSpeech: 'adverb',
    definition: 'by or in itself; intrinsically',
    examples: [
      'The algorithm is not slow per se, but memory-bound.',
      'Larger models are not better per se; efficient scaling is key.'
    ],
    tier: 4,
    category: 'connector'
  },
  {
    id: 'v_066',
    word: 'ipso facto',
    pronunciation: '/ˌɪpsoʊ ˈfæktoʊ/',
    partOfSpeech: 'adverb',
    definition: 'by that very fact or act; as an inevitable result',
    examples: [
      'A system that passes the Turing test is not ipso facto intelligent.',
      'Higher accuracy does not ipso facto imply better generalization.'
    ],
    tier: 4,
    category: 'connector'
  },
  {
    id: 'v_067',
    word: 'qua',
    pronunciation: '/kwɑː/',
    partOfSpeech: 'preposition',
    definition: 'in the capacity of; as',
    examples: [
      'The model qua language model has certain limitations.',
      'We analyze the system qua information processor.'
    ],
    tier: 4,
    category: 'connector'
  }
];

export default VOCABULARY;
