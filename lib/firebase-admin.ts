import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const firebaseAdminConfig = {
  projectId: "apex-healthcare-ecosystem",
  clientEmail: "firebase-adminsdk-fbsvc@apex-healthcare-ecosystem.iam.gserviceaccount.com",
  privateKey: `-----BEGIN PRIVATE KEY-----
MIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQDAW950OoHfOm30
0AP3LAg8fzvGw41nSYPV59ECXHhjJ1vhyfIH5QcPAMYk3QioNc47fZALGvPWGX7v
qiRBqfHHR/gn7jKehF1iVNfIaa7/B4+5y5CAU8nDNSJPZQB5+H42EAKAOPPeoDEs
czbnt/kXQvHOjxPTWaJhPQv/8kWY945K4D6doa7s87CqEMKPPANZ+TfptPInfPVi
28+5Hq4fY153CJQiM5jLnaZAswEfUnXwtWCvdMhEIXVok0zznXqC7lg9bAoiExVS
98Tp6/qEy2T8CRiONFzymQ3/DJ89M2WZrr5Ao9aLi6NtLoKkycmzfKpZlOd63/gx
hey9JaOPAgMBAAECggEAT1KzIefsnXK5XC6ZrAhe3x+ytUz310OEF6YQVTJvvKfC
5pHB+opyBjhR/WqewsrpYDPvvfyf18bMxyU47VEY8I5XoZPDEQZRghatoyodrXJf
TQVKcfjbZ2HWY7opX6Le3QluFpUlz8TsckGSvyxpDjQfhggPa2T3prSnaaTtGV4p
qF1NNbfzJP4ufsIDmxokwPijbpBwX64acual3pYHUxJhMuVoKSx/so9JbaX5pjyp
cjder91omlPFdAAsl5o/EveivIN2TrZz4UojbYoJEOg+pg6C5wuP+NPE0jkTzl2F
bWSouZCWzJSWRp3uO+fimMddaHtfQt2xn5ek6aCYBQKBgQDg7xigbyRRlJ8p5j3C
B2kV7+Twb4E/wFahKHO3yYRF3MGki+wVbW2WG00wMvHGGNUemdG9NLcw6deMBY6J
mE31R2VMZz3YEgIyeuHiKSRegHx66IJAFYaZ+ChYf+y8yuJrVPjXymUNTEsgpeg9
Yi5BoZ6+Ox27L+7eyYqBrLad2wKBgQDa7Qb6noA8cVbdwuLoYkvOyxal9Fn8RzHA
bZrQ/Tr46hcLt0Mrt2ydWxD9k/GTWGLeUcfQXhl3NJWgslv+q8upPFMFvpBEM3Um
6omuQmIf2yqFNbnO51Kyf0MKXHEbRdgqt2wQwTBhMvs9VB6iVr/wbpDDFKimh2CC
tHTBsVRRXQKBgEaXw0rWlrdjxXAI6mjymnBgEaHD3PR9ELMTVv3fKLwkREG4CCfR
aAssFlWCJ47cTEaGT+TpnnSjbxpqxAk623yXI5uO60HcpQPivPGVp+xgtrB8OCSU
nOHFmCPuQgYeRmEZEd/njT9XKlzctL5PCeVfK8rYEsSkjnstFWMNKWLxAoGBAJAW
vScqNwCRIDko0atdNsPOSwPDBY7TVN1vxhuS78NwXuapIZ6eRPB0RYSAYNk3rSrh
7H8pz9zzUR/JBF9jttGWEJaRS+Z3b73DVAbLTkXlO+Ec8URKX9V3iSpCmXb3y0Si
IJAOdscihNVijh8OtZmLS9/5st6X719XYhkxm2tJAoGBAK/iCGLYW7D7kepgSJ1R
d6CFMnwxs/90mvYflNo9abUdmhyDJFWeH+gPp+qPY5b5k0kEVVxzngDdyY+kGdiC
oN9w3Sv2MkeMO7mvwoE+KXrzAqbcMaMkSs8O3BSz++MyjNxaEKp3VWRvJfL4C3aP
nnwqyKnufbFbJdMy8p2D6u6MX
-----END PRIVATE KEY-----\n`,
};

export function getAdminFirestore(): any {
  if (!getApps().length) {
    try {
      initializeApp({
        credential: cert({
          projectId: process.env.FIREBASE_PROJECT_ID || firebaseAdminConfig.projectId,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL || firebaseAdminConfig.clientEmail,
          privateKey: (process.env.FIREBASE_PRIVATE_KEY || firebaseAdminConfig.privateKey).replace(/\\n/g, '\n'),
        }),
        storageBucket: "apex-healthcare-ecosystem.firebasestorage.app",
      });
    } catch (error) {
      console.warn("Failed to initialize Firebase Admin with service account credentials:", error);
    }
  }
  return getFirestore();
}
