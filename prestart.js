sc.PARTY_OPTIONS.push("hexacat");
// add functionality to access entity.target in action steps. code taken from Lub's mod.
//if(!activeMods.find(e => e.name === 'lqm-joern-mod')) {   
//    sc.CombatProxyEntity.inject({
//            onVarAccess: function (b, d) {
//                if (d[1] === "targetAttrib") {
//                    return this.target ? ig.vars.resolveObjectAccess(this.target.attributes, d, 2) : null;
//                }
//                return this.parent(b, d);
//            }
//        });
//    sc.BasicCombatant.inject({
//            onVarAccess: function (a, b) {
//                return b[1] == "target" ? ig.vars.forwardEntityVarAccess(this.getTarget(), b, 2) : b[1] == "guardedHits" ? this.combo.guardedHits : this.parent(a, b)
//            }
//        });
//}

//check elemental weaknesses and resists in action steps
sc.COMBAT_CONDITION.QT_TEST = ig.Class.extend({
    element: 0,
    _wm: new ig.Config({
        attributes: {
            element: {
                _type: 'Number',
                _info: 'The element id you are checking for',
            },
        },
    }),
    init(a) {},
    check(entity) {
        //this is a little (very) kludgy but worth it
        //I hate dealing with array indices
        //and the numbers are inconsistent with other places
        let elementNames = ["HEAT","COLD","SHOCK","WAVE"]
        let elemFactors = {
            HEAT: entity.getTarget().params.baseParams.elemFactor[0],
            COLD: entity.getTarget().params.baseParams.elemFactor[1],
            SHOCK: entity.getTarget().params.baseParams.elemFactor[2],
            WAVE: entity.getTarget().params.baseParams.elemFactor[3],
        }
        let weakestElems = {}
        let weakestElemValue = 0
        //also here. this should be done with indices but I. am. done.
        elementNames.forEach(element => {
            if (elemFactors[element] > weakestElemValue) {
                weakestElemValue = elemFactors[element]
                weakestElems = [element]
            }
            else if (elemFactors[element] == weakestElemValue) {
                weakestElems.push(element)
            }
        });
        console.log(entity.getTarget().enemyName + ':')
        console.log(weakestElems)
        return true
    },
})
ig.ACTION_STEP.QT_BY_WEAKEST_ELEMENT = ig.ActionStepBase.extend({
    branches: {},
    init() { },
    getBranchNames() {
        return ["neutral", "heat", "cold", "shock", "wave"];
    },
    getNext(entity) {
        elemFactor = entity.getTarget().params.baseParams.elemFactor
        weakestElem = [elemFactor[0]]
        //assuming I did this right, and knowing myself, I probably didn't, the array should contain all the weakest elements. so kulero dark knights would have all elements in the array, while goats would have heat and shock, and shocats would have only wave.
        for (let i=1; i < elemFactor.length; i++) {
            if (elemFactor[i] == weakestElem[0]) 
                weakestElem.push([elemFactor[i]])
            else if (elemFactor[i] > weakestElem[0])
                weakestElem = [elemFactor[i]]
        }
        switch (sc.combat.getElementMode(entity)) {
            case sc.ELEMENT.NEUTRAL:
                return this.branches.neutral;
            case sc.ELEMENT.HEAT:
                return this.branches.heat;
            case sc.ELEMENT.COLD:
                return this.branches.cold;
            case sc.ELEMENT.SHOCK:
                return this.branches.shock;
            case sc.ELEMENT.WAVE:
                return this.branches.wave;
        }
    }
});