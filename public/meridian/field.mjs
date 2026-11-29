// Synthetic fictional dataset F04. Public puzzle data; creator-only explanations live elsewhere.
export const reference = Object.freeze([[2,3],[7,4],[4,9],[10,8]]);
export const plates = Object.freeze({
 A: Object.freeze([[5,1],[10,2],[7,7],[13,6],[9,4]]),
 B: Object.freeze([[1,7],[6,8],[3,13],[9,12]])
});
export const target=Object.freeze([6,6]);
export function register(which,dx,dy){
 if(!Object.hasOwn(plates,which)||!Number.isInteger(dx)||!Number.isInteger(dy)||Math.abs(dx)>20||Math.abs(dy)>20)throw Error('Invalid plate transform');
 const shifted=plates[which].map(([x,y])=>[x+dx,y+dy]);
 const matches=reference.filter(([x,y])=>shifted.some(([u,v])=>x===u&&y===v)).length;
 const candidate=shifted.some(([x,y])=>x===target[0]&&y===target[1]);
 return {shifted,matches,candidate,calibrated:matches===reference.length};
}
export function successfulRegistration(which,dx,dy){return register(which,dx,dy).calibrated;}
