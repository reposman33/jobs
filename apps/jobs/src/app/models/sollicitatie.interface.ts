import { Timestamp } from "@angular/fire/firestore";

export interface Sollicitatie {
  id: string;
  aanvraag: string;
  datum: Timestamp;
  bedrijf: string;
  functie: string;
  locatie: string;
  motivatie: string;
  sluitingsdatum: Timestamp;
  status: 'accepted' | 'rejected' | 'pending';
}
