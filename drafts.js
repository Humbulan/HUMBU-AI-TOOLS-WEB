const CONTENT_TYPES = new Set([
  'social', 'whatsapp', 'product', 'support',
  'email', 'tender', 'proposal'
]);

const TONES = new Set([
  'professional', 'friendly', 'persuasive', 'simple'
]);

export function normalizeInput(input = {}) {
  const clean = (value, max = 500) =>
    typeof value === 'string'
      ? value.trim().replace(/\s+/g, ' ').slice(0, max)
      : '';

  return {
    businessName: clean(input.businessName, 100),
    serviceType: clean(input.serviceType, 50),
    contentType: clean(input.contentType, 30),
    audience: clean(input.audience, 120),
    tone: clean(input.tone, 30),
    details: clean(input.details, 500)
  };
}

export function isValidInput(data) {
  return Boolean(
    data &&
    data.businessName &&
    CONTENT_TYPES.has(data.contentType) &&
    TONES.has(data.tone) &&
    data.businessName.length <= 100 &&
    data.serviceType.length <= 50 &&
    data.audience.length <= 120 &&
    data.details.length <= 500
  );
}

function pick(list, variant = 0) {
  const number = Number(variant);
  const index = Math.abs(
    Number.isFinite(number) ? Math.trunc(number) : 0
  ) % list.length;
  return list[index];
}

function intro(tone, service, audience, variant) {
  const subject = service || 'our services';
  const target = audience || 'customers';

  const options = {
    professional: [
      `We would like to introduce ${subject} to ${target}.`,
      `This message provides information about ${subject} for ${target}.`
    ],
    friendly: [
      `Hello ${target}! We'd like to tell you about ${subject}.`,
      `Hi ${target}! Here is some information about ${subject}.`
    ],
    persuasive: [
      `Looking for a way to improve how you handle ${subject}?`,
      `Explore whether ${subject} could be a good fit for your needs.`
    ],
    simple: [
      `We are sharing information about ${subject} for ${target}.`,
      `Need information about ${subject}? Here is a place to start.`
    ]
  };

  return pick(options[tone], variant);
}

function closing(tone, business) {
  const options = {
    professional: `Contact ${business} to discuss your requirements.`,
    friendly: `Get in touch with ${business} to discuss what you need.`,
    persuasive: `Contact ${business} to discuss the next step.`,
    simple: `Contact ${business} to learn more.`
  };
  return options[tone];
}

export function generateLocalDraft(rawInput, variant = 0) {
  const data = normalizeInput(rawInput);

  if (!data.businessName) {
    throw new Error('Business name is required.');
  }
  if (!isValidInput(data)) {
    throw new Error('Invalid content type or tone.');
  }

  const business = data.businessName;
  const service = data.serviceType;
  const detail = data.details ||
    '[Add details about the product, service, scope, or message.]';
  const audience = data.audience || 'customers';
  const opening = intro(data.tone, service, audience, variant);
  const ending = closing(data.tone, business);

  if (data.contentType === 'social') {
    return `${business}

${opening}

${detail}

${ending}

#HumbuWandeme #SmallBusiness #BusinessSolutions`;
  }

  if (data.contentType === 'whatsapp') {
    const greetings = {
      professional: `Good day. This is ${business}.`,
      friendly: `Hi there! ${business} here.`,
      persuasive: `Hello from ${business}.`,
      simple: `${business} here.`
    };

    const bodies = [
      `We are contacting you about ${service || 'our services'}. ${detail} Would you like to discuss the next step?`,
      `Here is information about ${service || 'our services'}: ${detail} Let us know if you need more information.`,
      `We are reaching out regarding ${service || 'our services'}. ${detail} Reply if you have questions.`
    ];

    return `${greetings[data.tone]}

${pick(bodies, variant)}

${ending}`;
  }

  if (data.contentType === 'product') {
    const descriptions = {
      professional: `This description helps ${audience} understand the offering.`,
      friendly: 'Here is an overview to help you decide if it suits you.',
      persuasive: 'Review the details to see whether this offering meets your needs.',
      simple: 'Read the details and contact us if you have questions.'
    };

    return `${service || 'Product or service description'}

${detail}

${descriptions[data.tone]}

Provided by ${business}.

${ending}`;
  }

  if (data.contentType === 'support') {
    const greetings = {
      professional: 'Thank you for contacting us.',
      friendly: 'Hi there! Thanks for reaching out.',
      persuasive: 'Thank you for getting in touch. We would like to help.',
      simple: 'Thanks for contacting us.'
    };

    const responses = {
      professional: `We received your message regarding: ${detail}. We will review the information and respond with the next steps once confirmed.`,
      friendly: `We understand you are asking about: ${detail}. Please share any extra details that could help us assist you.`,
      persuasive: `Your question about ${detail} is important to us. Please share more details so we can discuss suitable next steps.`,
      simple: `Your message is about: ${detail}. Please share any extra information we need to help you.`
    };

    return `${greetings[data.tone]}

${responses[data.tone]}

Regards,
${business}`;
  }

  if (data.contentType === 'email') {
    const subjects = {
      professional: [`Subject: Information about ${service || detail}`, `Subject: Enquiry regarding ${service || detail}`],
      friendly: [`Subject: Let's talk about ${service || detail}`, `Subject: A quick note about ${service || detail}`],
      persuasive: [`Subject: Explore your options for ${service || detail}`, `Subject: Discuss the next step for ${service || detail}`],
      simple: [`Subject: ${service || detail}`, 'Subject: Information you requested']
    };

    return `${pick(subjects[data.tone], variant)}

Hello ${audience || 'there'},

${opening}

${detail}

${ending}

Regards,
${business}`;
  }

  if (data.contentType === 'tender') {
    return `TENDER SUBMISSION COVER LETTER

To: [Insert procuring institution and department]
Subject: [Insert tender reference] — ${detail}

Dear Sir/Madam,

${business} submits this letter for consideration regarding the opportunity described below.

Scope / requirement: ${detail}
Service category: ${service || '[Insert service category]'}

Complete and verify these details before submission:

- Company registration: [Insert verified details]
- CSD registration: [Insert verified status/reference if applicable]
- Tax compliance: [Insert verified status/reference if applicable]
- Relevant experience: [Insert verified information only]
- Contact person and details: [Insert verified details]
- Supporting documents: [List confirmed attachments]

We appreciate your consideration.

Yours faithfully,
${business}`;
  }

  if (data.contentType === 'proposal') {
    return `PROJECT PROPOSAL: ${detail}

Prepared by: ${business}
Prepared for: ${audience}
Service category: ${service || '[Insert service category]'}

1. PURPOSE
This proposal outlines a possible approach to:
${detail}

2. SCOPE OF WORK
- Confirm requirements and expected outcomes with the client.
- Agree on deliverables, responsibilities, timelines, and acceptance criteria.
- Confirm required materials, systems, and third-party services.

3. DELIVERY PLAN
- Confirm requirements.
- Agree on scope, timeline, and costs.
- Implement and review the agreed work.

4. ITEMS TO CONFIRM
- Pricing and payment terms: [Insert approved details]
- Timeline: [Insert agreed dates]
- Qualifications and experience: [Insert verified details only]
- Support and maintenance: [Insert agreed terms]

5. NEXT STEPS
${ending}

Prepared by ${business}`;
  }

  return detail;
}
