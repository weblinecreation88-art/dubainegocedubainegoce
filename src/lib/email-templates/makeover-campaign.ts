/**
 * Template d'email pour la campagne "Nouvelle identité Dubaï Négoce"
 * Message : Tout a changé… sauf le prix unique de 35 € sur tous les parfums.
 */

export interface CampaignProduct {
  name: string;
  brand: string;
  image: string;
  price: number;
  slug: string;
  shortDescription: string;
}

export function renderMakeoverCampaignEmail(
  userName: string,
  _userEmail: string,
  featuredProducts: CampaignProduct[],
  _promoCode: string = ''
): string {
  const safeName = userName?.trim() || 'cher client';

  const productCells = featuredProducts
    .slice(0, 3)
    .map((product) => {
      let imageUrl = product.image;
      if (imageUrl && !imageUrl.startsWith('http')) {
        imageUrl = `https://dubainegoce.fr${imageUrl}`;
      }
      return `
        <td width="33.33%" valign="top" style="padding: 8px;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background: #ffffff; border: 1px solid #e6ded1; border-radius: 6px; overflow: hidden;">
            <tr>
              <td align="center" style="background: #faf7f2; padding: 14px 10px; height: 150px;">
                ${
                  imageUrl
                    ? `<img src="${imageUrl}" alt="${product.name}" width="120" style="display: block; max-width: 120px; max-height: 135px; width: auto; height: auto; margin: 0 auto;" />`
                    : `<span style="color: #8c7853; font-size: 13px;">Parfum</span>`
                }
              </td>
            </tr>
            <tr>
              <td align="center" style="padding: 14px 10px 16px;">
                <div style="font-size: 10px; color: #b8955f; text-transform: uppercase; letter-spacing: 1.5px; font-weight: 600; margin-bottom: 6px;">
                  ${product.brand}
                </div>
                <div style="font-size: 13px; font-weight: 600; color: #1d1a16; line-height: 1.35; min-height: 36px; margin-bottom: 8px;">
                  ${product.name}
                </div>
                <div style="font-size: 16px; font-weight: 700; color: #1d1a16; margin-bottom: 12px;">
                  ${product.price.toFixed(0)} €
                </div>
                <a href="https://dubainegoce.fr/parfum/${product.slug}" style="display: inline-block; background: #1d1a16; color: #ffffff; text-decoration: none; font-size: 11px; font-weight: 600; letter-spacing: 0.8px; text-transform: uppercase; padding: 9px 14px; border-radius: 3px;">
                  Découvrir
                </a>
              </td>
            </tr>
          </table>
        </td>
      `;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="fr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Tout a changé chez Dubaï Négoce… sauf le prix</title>
  </head>
  <body style="margin: 0; padding: 0; background-color: #f3ede3; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #1d1a16;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f3ede3; padding: 28px 12px;">
      <tr>
        <td align="center">
          <table width="640" cellpadding="0" cellspacing="0" border="0" style="max-width: 640px; width: 100%; background-color: #ffffff; border: 1px solid #e6ded1; border-radius: 6px; overflow: hidden;">

            <!-- En-tête -->
            <tr>
              <td align="center" style="background-color: #1d1a16; padding: 40px 28px;">
                <div style="font-family: Georgia, 'Times New Roman', serif; font-size: 28px; letter-spacing: 4px; color: #ffffff; font-weight: 500; text-transform: uppercase;">
                  DUBAÏ NÉGOCE
                </div>
                <div style="font-size: 11px; letter-spacing: 2.5px; color: #b8955f; text-transform: uppercase; margin-top: 8px;">
                  Parfums authentiques de Dubaï
                </div>
                <div style="width: 48px; height: 1px; background-color: #b8955f; margin: 22px auto;"></div>
                <h1 style="font-family: Georgia, 'Times New Roman', serif; font-size: 26px; font-weight: 400; color: #ffffff; margin: 0; line-height: 1.3;">
                  Tout a changé… sauf le prix.
                </h1>
              </td>
            </tr>

            <!-- Corps -->
            <tr>
              <td style="padding: 36px 32px 20px;">
                <p style="font-size: 16px; color: #1d1a16; margin: 0 0 16px;">
                  Bonjour <strong>${safeName}</strong>,
                </p>
                <p style="font-size: 15px; color: #4a443c; line-height: 1.7; margin: 0 0 16px;">
                  Merci encore pour votre confiance chez <strong>Dubaï Négoce</strong>. Aujourd'hui, nous sommes ravis de vous dévoiler notre <strong>nouvelle identité</strong> : un site plus clair, plus fluide et plus élégant, entièrement repensé pour vous aider à trouver votre prochain parfum en quelques secondes.
                </p>

                <!-- Encart Prix Unique 35 € -->
                <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #faf7f2; border: 1px solid #e6ded1; border-radius: 6px; margin: 26px 0;">
                  <tr>
                    <td align="center" style="padding: 28px 20px;">
                      <div style="font-size: 11px; letter-spacing: 2px; color: #b8955f; text-transform: uppercase; font-weight: 700; margin-bottom: 8px;">
                        Notre promesse reste intacte
                      </div>
                      <div style="font-family: Georgia, 'Times New Roman', serif; font-size: 46px; font-weight: 700; color: #1d1a16; line-height: 1;">
                        35 €
                      </div>
                      <div style="font-size: 14px; font-weight: 600; color: #1d1a16; text-transform: uppercase; letter-spacing: 1px; margin-top: 10px;">
                        Prix unique sur tous nos parfums
                      </div>
                      <p style="font-size: 13px; color: #5d564c; margin: 10px 0 0; line-height: 1.6;">
                        Lattafa · Maison Alhambra · French Avenue · Fragrance World · Paris Corner · Ard Al Zaafaran
                      </p>
                    </td>
                  </tr>
                </table>

                <!-- CTA Principal -->
                <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 24px 0 32px;">
                  <tr>
                    <td align="center">
                      <a href="https://dubainegoce.fr" style="display: inline-block; background-color: #b8955f; color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; padding: 15px 36px; border-radius: 3px;">
                        Découvrir la nouvelle boutique →
                      </a>
                    </td>
                  </tr>
                </table>

                <!-- Sélection du moment -->
                <h2 style="font-family: Georgia, 'Times New Roman', serif; font-size: 22px; font-weight: 500; color: #1d1a16; text-align: center; margin: 8px 0 18px;">
                  Nos 3 incontournables du moment
                </h2>

                <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 24px;">
                  <tr>
                    ${productCells}
                  </tr>
                </table>

                <!-- Réassurance -->
                <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #faf7f2; border-top: 1px solid #e6ded1; border-bottom: 1px solid #e6ded1; margin: 24px 0;">
                  <tr>
                    <td style="padding: 18px 20px; font-size: 13px; color: #4a443c; line-height: 1.8;">
                      <strong>✓ 100 % authentiques</strong> — Flacons neufs sous blister scellé officiel<br />
                      <strong>✓ Expédiés depuis la France</strong> — Préparation rapide en 24/48h<br />
                      <strong>✓ Livraison Mondial Relay offerte dès 2 parfums</strong> (dès 4,10 € sinon)
                    </td>
                  </tr>
                </table>

                <p style="font-size: 14px; color: #4a443c; line-height: 1.7; margin: 20px 0 0;">
                  Au plaisir de vous retrouver très bientôt sur <a href="https://dubainegoce.fr" style="color: #b8955f; font-weight: 600; text-decoration: none;">dubainegoce.fr</a>,<br />
                  <strong>L'équipe Dubaï Négoce</strong>
                </p>
              </td>
            </tr>

            <!-- Pied de page -->
            <tr>
              <td align="center" style="background-color: #1d1a16; padding: 24px 20px; color: #cfc6b8; font-size: 12px; line-height: 1.7;">
                <div style="color: #ffffff; font-weight: 600; letter-spacing: 1px; margin-bottom: 4px;">DUBAÏ NÉGOCE</div>
                <div>52 Rue Alphonse Durand, 78200 Mantes-la-Jolie, France</div>
                <div>
                  <a href="mailto:contact@dubainegoce.fr" style="color: #b8955f; text-decoration: none;">contact@dubainegoce.fr</a>
                </div>
                <div style="margin-top: 10px; font-size: 11px; color: #9c9284;">
                  Vous recevez cet e-mail car vous êtes client(e) ou inscrit(e) sur dubainegoce.fr ·
                  <a href="https://dubainegoce.fr/mentions-legales" style="color: #cfc6b8; text-decoration: underline;">Mentions légales</a>
                </div>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}
