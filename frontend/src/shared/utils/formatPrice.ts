const priceFormatter = new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN' });

// Prices are stored in grosze (1 PLN = 100 grosze); e.g. 2500 -> "25,00 zł".
export const formatPrice = (amountInGrosze: number) => priceFormatter.format(amountInGrosze / 100);
