<script setup>
// 답변의 근거 목록. 사례는 원문을, 관세율은 세율 표를 펼쳐 본다. props: evidence(API 의 result.evidence)
import { formatCode } from '@/utils/codeTree'
import { tidyEvidenceText } from '@/utils/evidenceText'

defineProps({
  evidence: { type: Array, required: true },
})
</script>

<template>
  <details class="evidence">
    <summary>근거 {{ evidence.length }}건</summary>
    <ul>
      <li v-for="doc in evidence" :key="doc.id">
        <!-- 원문도 세율도 없으면(이전 API) 제목만 보인다. -->
        <details v-if="doc.text || doc.rates?.length">
          <summary>{{ doc.title }} {{ doc.locator }}</summary>
          <p v-if="doc.text" class="text">{{ tidyEvidenceText(doc.text) }}</p>
          <div v-else class="table">
            <table>
              <caption>
                {{
                  doc.territoryName
                }}
                수입 관세율
                <template v-if="doc.sourceAsOf"> · 자료 기준일 {{ doc.sourceAsOf }}</template>
              </caption>
              <thead>
                <tr>
                  <th scope="col">품목번호</th>
                  <th scope="col">세율 종류</th>
                  <th scope="col">세율</th>
                  <th scope="col">협정</th>
                  <th scope="col">적용 기간</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(rate, index) in doc.rates" :key="index">
                  <td>{{ formatCode(rate.nationalCode) }}</td>
                  <td>{{ rate.rateKindName || rate.rateKind }}</td>
                  <td>{{ rate.expression ?? rate.value }}</td>
                  <td>{{ rate.agreement }}</td>
                  <td>{{ rate.validStart }} ~ {{ rate.validEnd }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </details>
        <span v-else>{{ doc.title }} {{ doc.locator }}</span>
      </li>
    </ul>
  </details>
</template>

<style scoped>
.evidence {
  margin: 12px 0;
  color: var(--color-text-sub);
  font-size: 0.85rem;
}

summary {
  cursor: pointer;
}

li {
  margin-top: 6px;
}

.text {
  margin: 6px 0 0;
  padding: 10px 12px;
  border-radius: var(--radius-2);
  background: #f1f5f9;
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

/* 좁은 화면에서는 표만 가로로 스크롤한다 */
.table {
  margin-top: 6px;
  overflow-x: auto;
}

table {
  border-collapse: collapse;
  background: #fff;
  white-space: nowrap;
}

caption {
  padding-bottom: 4px;
  text-align: left;
}

th,
td {
  padding: 5px 10px;
  border: 1px solid var(--color-border);
  text-align: left;
}
</style>
