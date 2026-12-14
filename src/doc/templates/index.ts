// [LOCKED] type → 템플릿 연결표
import type { DocTemplate, DocType } from '../../types';
import { projectTemplate } from './project';
import { aboutTemplate } from './about';
import { skillsTemplate } from './skills';
import { experienceTemplate } from './experience';
import { contactTemplate } from './contact';
import { listTemplate } from './list';

export const templates: Record<DocType, DocTemplate> = {
  project: projectTemplate,
  about: aboutTemplate,
  skills: skillsTemplate,
  experience: experienceTemplate,
  contact: contactTemplate,
  list: listTemplate,
};
