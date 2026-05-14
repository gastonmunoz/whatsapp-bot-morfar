import { Controller, Get } from '@nestjs/common';
import { StateService } from '../state/state.service';

const STARTED_AT = Date.now();
const DEPLOYED_AT = new Date().toISOString();

@Controller()
export class HealthController {
  constructor(private readonly state: StateService) {}

  @Get()
  health() {
    return {
      ok: true,
      bot: 'MorfAR',
      slug: 'morfar',
      office: 'Chef de heladera AR / planificador de comidas',
      version: '0.1.0',
      uptime_seconds: Math.floor((Date.now() - STARTED_AT) / 1000),
      active_phones_in_memory: this.state.activePhones(),
      deployed_at: DEPLOYED_AT,
    };
  }
}
