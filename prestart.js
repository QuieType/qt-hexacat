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

    },
})
//The frame for this action step was borrowed from el-tweaks's EL_ELEMENT_IF. thank you!
ig.ACTION_STEP.QT_BY_WEAKEST_ELEMENT = ig.ActionStepBase.extend({
    branches: {},
    init() { },
    getBranchNames() {
        return ["neutral", "heat", "cold", "shock", "wave"];
    },
    getNext(entity) {
        let elementNames = ["NEUTRAL","HEAT","COLD","SHOCK","WAVE"]
        //this is a little (very) kludgy but worth it
        //I hate dealing with array indices
        let elemFactors = {
            NEUTRAL: 1.0001, //slightly higher, so that if there are no elemental weaknesses, neutral will win. Just to be slightly less chaotic, and also to make this spell worse against elementally strong enemies, which is intended.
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
        let chosenElement = weakestElems[Math.floor(Math.random() * weakestElems.length)]; //ty stackoverflow!
        if (sc.combat.getElementMode(entity.getCombatantRoot()) !== sc.ELEMENT.NEUTRAL) {
            chosenElement = elementNames[sc.combat.getElementMode(entity.getCombatantRoot())]
        }
        switch (chosenElement) {
            case "NEUTRAL" || sc.ELEMENT.NEUTRAL:
                return this.branches.neutral;
            case "HEAT" || sc.ELEMENT.HEAT:
                return this.branches.heat;
            case "COLD" || sc.ELEMENT.COLD:
                return this.branches.cold;
            case "SHOCK" || sc.ELEMENT.SHOCK:
                return this.branches.shock;
            case "WAVE" || sc.ELEMENT.WAVE:
                return this.branches.wave;
        }
    }
});