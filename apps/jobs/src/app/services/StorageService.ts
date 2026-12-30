import { inject, Injectable } from '@angular/core';
import {
  Firestore,
  collection,
  doc,
  deleteDoc,
  updateDoc,
  getDoc,
  DocumentData,
  addDoc,
  query,
  where,
  DocumentReference,
  QuerySnapshot,
  getDocs,
} from '@angular/fire/firestore';
import { Sollicitatie } from '../../../models/sollicitatie.interface';
// Import the functions you need from the SDKs you need
import { from, Observable } from 'rxjs';
import { AuthService } from './auth-service';

@Injectable({
  providedIn: 'root',
})
export class StorageService {
  protected querySnapshot!: QuerySnapshot<DocumentData>;
  private _current_paginator_page = 0; 

  private firestore = inject(Firestore)
  private authService = inject(AuthService)

  // geef een Promise die resolved naar een Sollicitatie []
  //  getDocumentsOnce: wordt niet opnieuw aangeroepen als upstream een document dat aan query voldoet wijzigt
  async getDocumentsOnce(): Promise<Sollicitatie[]> {
    const ref = collection(this.firestore, 'jobs');
    const q = query(ref, where('userId', '==', this.authService.userId));
    const docs = await getDocs(q);
    const jobs: Sollicitatie[] = [];

    docs.forEach((doc) => {
      const sollicitatie: Sollicitatie = doc.data() as Sollicitatie;
      jobs.push({ ...sollicitatie, id: doc.id });
    });
    return jobs;
  }

  // Voeg een nieuwe sollicitatie toe
  addSollicitatie(
    sollicitatie: Sollicitatie
  ): Promise<DocumentReference<DocumentData, DocumentData>> {
    const sollicitatieRef = collection(this.firestore, 'jobs');
    return addDoc(sollicitatieRef, sollicitatie);
  }

  // Haal alle jobs op
  getAlljobs(): Promise<Sollicitatie[]> {
    return this.getDocumentsOnce();
  }

  // Update een sollicitatie
  updateSollicitatie(id: string, sollicitatie: Sollicitatie): Promise<void> {
    const sollicitatieRef = doc(this.firestore, `jobs/${id}`);
    return updateDoc(sollicitatieRef, { ...sollicitatie });
  }

  // Verwijder een sollicitatie
  deleteSollicitatie(id: string): Promise<void> {
    const sollicitatieRef = doc(this.firestore, `jobs/${id}`);
    return deleteDoc(sollicitatieRef);
  }

  // Haal een specifieke sollicitatie op
  getSollicitatieById(id: string): Observable<Sollicitatie> {
    const sollicitatieRef = doc(this.firestore, `jobs/${id}`);
    return from(
      getDoc(sollicitatieRef).then((docSnap) => {
        if (docSnap.exists()) {
          return docSnap.data() as Sollicitatie;
        } else {
          throw new Error('Sollicitatie not found');
        }
      })
    );
  }

  getLocaties(): Promise<string[]> {
    return this.getDocumentsOnce().then((jobs: Sollicitatie[]): string[] => {
      const locatiesSet = new Set<string>();
      jobs.forEach((sollicitatie) => {
        if (sollicitatie.locatie) {
          locatiesSet.add(sollicitatie.locatie);
        }
      });
      return Array.from(locatiesSet).sort((a, b) => a.localeCompare(b, 'NL'));
    });
  }

  getBedrijven(): Promise<string[]> {
    return this.getDocumentsOnce().then((jobs): string[] => {
      const bedrijvenSet = new Set<string>();
      jobs.forEach((sollicitatie) => {
        if (sollicitatie.bedrijf) {
          bedrijvenSet.add(sollicitatie.bedrijf);
        }
      });
      return Array.from(bedrijvenSet).sort((a, b) => a.localeCompare(b, 'NL'));
    });
  }

  async searchSollicitaties(searchText: string): Promise<Sollicitatie[]> {
    const jobs = await this.getDocumentsOnce();
    const needle = searchText.trim().toLowerCase();
    if (!needle) {
      return jobs;
    }
    return jobs.filter(
      (j) =>
        j.bedrijf?.toLowerCase().includes(needle)
    );
  }

  /**
   * firestore document sluitingsdatum veld heeft een mix van lege string en null waarden,
   * deze functie zet alle lege string waarden om naar null
   */
  async fixSluitingsdatumType() {
    const colRef = collection(this.firestore, 'jobs');
    const q = query(colRef, where('sluitingsdatum', '==', ''));
    const querySnapshot = await getDocs(q);
    
    querySnapshot.forEach(async (docSnap) => {
      const docRef = doc(this.firestore, `jobs/${docSnap.id}`);
      await updateDoc(docRef, { sluitingsdatum: null });
     
    });
  }

  get currentPaginatorPage(): number {
    return this._current_paginator_page;
  }

  set currentPaginatorPage(page: number) {
    this._current_paginator_page = page;
  }
}
