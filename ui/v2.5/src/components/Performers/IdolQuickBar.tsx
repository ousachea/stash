import React from "react";
import { Button, Dropdown } from "react-bootstrap";
import { useIntl } from "react-intl";
import cx from "classnames";
import { CriterionModifier } from "src/core/generated-graphql";
import { ListFilterModel } from "src/models/list-filter/filter";
import { PerformerListFilterOptions } from "src/models/list-filter/performers";
import {
  Criterion,
  ModifierCriterion,
  CriterionValue,
} from "src/models/list-filter/criteria/criterion";
import { FavoritePerformerCriterionOption } from "src/models/list-filter/criteria/favorite";
import { cupRegex, nameStartsWithRegex } from "src/utils/idol";

const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const cups = "ABCDEFGHIJK".split("");

function regexCriterion(type: "name" | "measurements", regex: string) {
  const option = PerformerListFilterOptions.criterionOptions.find(
    (o) => o.type === type
  )!;
  const c = option.makeCriterion() as ModifierCriterion<CriterionValue>;
  c.modifier = CriterionModifier.MatchesRegex;
  c.value = regex;
  return c;
}

function regexValue(filter: ListFilterModel, type: "name" | "measurements") {
  const c = filter.criteriaFor(type)[0] as
    | ModifierCriterion<CriterionValue>
    | undefined;
  return c?.modifier === CriterionModifier.MatchesRegex ? c.value : undefined;
}

// criteria the quick bar shows itself, so the filter tag row can skip them
export function isQuickBarCriterion(c: Criterion) {
  const m = c as ModifierCriterion<CriterionValue>;
  if (m.modifier !== CriterionModifier.MatchesRegex) return false;
  const type = c.criterionOption.type;
  if (type === "name")
    return letters.some((l) => m.value === nameStartsWithRegex(l));
  if (type === "measurements") return cups.some((x) => m.value === cupRegex(x));
  return false;
}

interface IProps {
  filter: ListFilterModel;
  setFilter: (f: ListFilterModel) => void;
}

// Favorites / cup quick filters and an A–Z jump bar for the idol directory.
export const IdolQuickBar: React.FC<IProps> = ({ filter, setFilter }) => {
  const intl = useIntl();
  const favorite = filter.criteriaFor("filter_favorites").length > 0;
  const nameRegex = regexValue(filter, "name");
  const cup = cups.find(
    (c) => regexValue(filter, "measurements") === cupRegex(c)
  );

  function toggleFavorite() {
    if (favorite) {
      setFilter(filter.removeCriterion("filter_favorites"));
      return;
    }
    const c = FavoritePerformerCriterionOption.makeCriterion();
    (c as ModifierCriterion<CriterionValue>).value = "true";
    setFilter(filter.replaceCriteria("filter_favorites", [c]));
  }

  function setCup(value?: string) {
    setFilter(
      value
        ? filter.replaceCriteria("measurements", [
            regexCriterion("measurements", cupRegex(value)),
          ])
        : filter.removeCriterion("measurements")
    );
  }

  function setLetter(value?: string) {
    setFilter(
      value
        ? filter.replaceCriteria("name", [
            regexCriterion("name", nameStartsWithRegex(value)),
          ])
        : filter.removeCriterion("name")
    );
  }

  const allLower = intl.formatMessage({ id: "all" });
  const all = allLower.charAt(0).toUpperCase() + allLower.slice(1);

  return (
    <div className="idol-quick-bar">
      <div className="idol-quick-filters">
        <Button
          className={cx("idol-chip", { active: favorite })}
          onClick={toggleFavorite}
          aria-pressed={favorite}
        >
          ♥ {intl.formatMessage({ id: "favourite" })}
        </Button>
        <Dropdown>
          <Dropdown.Toggle className={cx("idol-chip", { active: !!cup })}>
            {intl.formatMessage({ id: "cup" })}
            {cup ? `: ${cup}` : ""}
          </Dropdown.Toggle>
          <Dropdown.Menu className="idol-cup-menu">
            <Dropdown.Item onClick={() => setCup()}>{all}</Dropdown.Item>
            {cups.map((c) => (
              <Dropdown.Item
                key={c}
                active={c === cup}
                onClick={() => setCup(c)}
              >
                {c}
              </Dropdown.Item>
            ))}
          </Dropdown.Menu>
        </Dropdown>
      </div>
      <nav className="idol-letters" aria-label="Jump to letter">
        <Button
          className={cx("idol-letter", { active: !nameRegex })}
          onClick={() => setLetter()}
        >
          {all}
        </Button>
        {letters.map((l) => (
          <Button
            key={l}
            className={cx("idol-letter", {
              active: nameRegex === nameStartsWithRegex(l),
            })}
            onClick={() => setLetter(l)}
          >
            {l}
          </Button>
        ))}
      </nav>
    </div>
  );
};
