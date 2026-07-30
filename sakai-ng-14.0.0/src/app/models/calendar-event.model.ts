export interface CalendarEvent {
    title: string;
    start: Date | string | null;
    end: Date | string | null;
    allDay?: boolean;
    extendedProps?: {
      description?: string;
      lieu?: string;
      capacite?: number;
      local?: string;
      statut?: string;
      categorie?: string;
      latitude?: string | null;
      longitude?: string | null;
    };
  }
  