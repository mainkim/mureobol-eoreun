// Cloud consent limits BOTH possible inference routes to public material.
export function requestMaterial({allowCloud,concern,topic,record,question}) {
 return {concern:allowCloud?topic:(concern||topic),record,question,allowCloud};
}
