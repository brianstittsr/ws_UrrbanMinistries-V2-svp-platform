import { AttestationParagraph } from "@/types/kiosk-interview";

// ============================================================================
// Attestation Content (Pages 6-8 of SPA Enhanced Application)
// 9 paragraphs in Spanish with English translations
// ============================================================================

export const attestationParagraphs: AttestationParagraph[] = [
  {
    id: "veracidad",
    spanish: `Declaro que toda la información proporcionada en esta solicitud es veraz y correcta. Entiendo que proporcionar información falsa puede resultar en la negación de servicios o la terminación de servicios existentes.`,
    english: `I declare that all information provided in this application is true and correct. I understand that providing false information may result in denial of services or termination of existing services.`,
  },
  {
    id: "consentimiento_tratamiento",
    spanish: `Autorizo a Urban Ministries y a su personal médico a proporcionar atención médica según sea necesario. Entiendo que mi participación en el programa es voluntaria y puedo retirar mi consentimiento en cualquier momento.`,
    english: `I authorize Urban Ministries and its medical staff to provide medical care as needed. I understand that my participation in the program is voluntary and I may withdraw my consent at any time.`,
  },
  {
    id: "seguridad_ninos",
    spanish: `Si soy padre, madre o tutor legal de menores, autorizo a Urban Ministries a proporcionar servicios médicos a mis hijos bajo mi cuidado. Entiendo que Urban Ministries seguirá las leyes estatales y federales sobre el cuidado de menores.`,
    english: `If I am a parent, guardian, or legal custodian of minors, I authorize Urban Ministries to provide medical services to my children under my care. I understand that Urban Ministries will follow state and federal laws regarding minor care.`,
  },
  {
    id: "normas_clinicas",
    spanish: `Me comprometo a seguir todas las normas clínicas y el código de conducta de Urban Ministries. Esto incluye tratar al personal y a otros pacientes con respeto, mantener un ambiente seguro, y cumplir con todas las citas programadas.`,
    english: `I commit to following all clinical rules and the code of conduct at Urban Ministries. This includes treating staff and other patients with respect, maintaining a safe environment, and keeping all scheduled appointments.`,
  },
  {
    id: "confidencialidad",
    spanish: `Entiendo que mi información médica y personal será mantenida confidencial según las leyes HIPAA. Urban Ministries solo compartirá mi información con proveedores médicos autorizados cuando sea necesario para mi atención.`,
    english: `I understand that my medical and personal information will be kept confidential according to HIPAA laws. Urban Ministries will only share my information with authorized medical providers when necessary for my care.`,
  },
  {
    id: "tarjeta_programa",
    spanish: `Entiendo que recibiré una tarjeta de programa que debo presentar en cada visita. Si pierdo mi tarjeta, puedo obtener un reemplazo pagando una tarifa nominal.`,
    english: `I understand that I will receive a program card that I must present at each visit. If I lose my card, I can obtain a replacement by paying a nominal fee.`,
  },
  {
    id: "certificacion_anual",
    spanish: `Entiendo que debo recertificar mi elegibilidad anualmente para continuar recibiendo servicios. Urban Ministries me contactará cuando sea el momento de recertificar.`,
    english: `I understand that I must recertify my eligibility annually to continue receiving services. Urban Ministries will contact me when it is time to recertify.`,
  },
  {
    id: "programas_asistencia",
    spanish: `Autorizo a Urban Ministries a solicitar información sobre mi elegibilidad para programas de asistencia gubernamentales (Medicaid, SNAP, etc.) según sea necesario para determinar mi elegibilidad para servicios.`,
    english: `I authorize Urban Ministries to request information about my eligibility for government assistance programs (Medicaid, SNAP, etc.) as needed to determine my eligibility for services.`,
  },
  {
    id: "tramites_adicionales",
    spanish: `Entiendo que Urban Ministries puede requerir documentación adicional o trámites para completar mi solicitud. Me comprometo a proporcionar cualquier información solicitada de manera oportuna.`,
    english: `I understand that Urban Ministries may require additional documentation or paperwork to complete my application. I commit to providing any requested information in a timely manner.`,
  },
  {
    id: "citas_perdidas",
    spanish: `Entiendo que tres (3) citas perdidas dentro de un período de 12 meses me descalificarán para los servicios de la Clínica Open Door. Debo cancelar mis citas con al menos 24 horas de anticipación; de lo contrario, contarán como citas perdidas. Entiendo que es mi responsabilidad llegar a tiempo: si llego más de 10 minutos tarde, no seré atendido/a, aunque no contará como cita perdida. Entiendo que las citas perdidas pueden afectar mi elegibilidad para los servicios.`,
    english: `I understand that three (3) missed appointments within a 12-month period will disqualify me for services from the Open Door Clinic. I must cancel appointments at least 24 hours in advance, or they will count as missed appointments. I understand it is my responsibility to arrive on time: if I arrive more than 10 minutes late, I will not be seen, although it will not count as a missed appointment. I understand that missed appointments may affect my eligibility for services.`,
  },
  {
    id: "responsabilidades_renovacion",
    spanish: `Entiendo que es mi responsabilidad llamar a la línea de renovación (919-746-0098) un mes antes de que expire mi elegibilidad para programar una cita de renovación. Una vez que mi elegibilidad haya expirado, NO podré recoger mis medicamentos ni recibir referencias de especialidad. También entiendo que es mi responsabilidad entregar los impuestos del año siguiente y las cartas del Seguro Social del año actual para todas las personas en mi hogar antes del 1 de mayo de cada año. Entiendo que hay una cuota administrativa anual de cuarenta dólares ($40) que puedo pagar durante mi período de elegibilidad. Entiendo que la Clínica Open Door y su farmacia están cerradas los viernes, y que si otra persona recoge mis medicamentos debe presentar una carta de autorización firmada por mí.`,
    english: `I understand that it is my responsibility to call the renewal line (919-746-0098) one month before my eligibility expires to schedule a renewal appointment. Once my eligibility has expired, I will NOT be able to pick up my medicines or receive specialty referrals. I also understand that it is my responsibility to bring the following year's taxes and current year's Social Security letters for everyone in my household by May 1st of that year. I understand there is a forty-dollar ($40) annual administrative fee that can be paid during my eligibility. I understand that the Open Door Clinic and its pharmacy are closed on Fridays, and that if someone else picks up my medications they must present a letter of authorization signed by me.`,
  },
  {
    id: "notificacion_seguro",
    spanish: `Entiendo que es mi responsabilidad notificar al departamento de Access to Care si comienzo a recibir seguro médico a través del trabajo, Medicaid, Medicare o el mercado de seguros. No hacerlo puede descalificarme permanentemente de los servicios. Si soy elegible para Medicaid, Medicare o un seguro médico asequible a través del trabajo y elijo no recibirlo, NO seré elegible para los servicios en la Clínica Open Door. Entiendo que los servicios están disponibles para las personas de nuestra comunidad que no tienen acceso a un seguro médico.`,
    english: `I understand that it is my responsibility to notify the Access to Care department if I start receiving health insurance through work, Medicaid, Medicare, or the healthcare marketplace. Failure to do so may disqualify me permanently for services. If I become eligible for Medicaid, Medicare, or affordable health insurance through work and choose to opt out of receiving it, I will NOT be eligible for services at the Open Door Clinic. I understand services are available for those in our community who do not have access to health insurance.`,
  },
];

export const getAttestationParagraphById = (id: string): AttestationParagraph | undefined => {
  return attestationParagraphs.find((p) => p.id === id);
};

export const getAllAttestationParagraphs = (): AttestationParagraph[] => {
  return attestationParagraphs;
};
