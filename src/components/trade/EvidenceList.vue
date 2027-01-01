<script setup>
// 답변의 근거 목록. 사례는 원문을, 관세율은 세율 표를 펼쳐 본다. props: evidence(API 의 result.evidence)
import { formatCode } from '@/utils/codeTree'
import { tidyEvidenceText } from '@/utils/evidenceText'

// evidence: 답변의 근거 목록. 부모(TradeAnswer)가 넘긴다.
defineProps({
  evidence: { type: Array, required: true },
})
</script>

<template>
  <details class="evidence">
    <summary>근거 {{ evidence.length }}건</summary>
    <ul>
      <!-- 근거 하나. 펼칠 내용이 있으면 접이식, 없으면 제목만 -->
      <li v-for="doc in evidence" :key="doc.id">
        <!-- 원문도 세율도 없으면(이전 API) 제목만 보인다. -->
        <details v-if="doc.text || doc.rates?.length">
          <summary>{{ doc.title }} {{ doc.locator }}</summary>
          <!-- 원문이 있으면 글을, 없으면 세율 표를 보인다. -->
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

<style scoped lang="scss" src="./EvidenceList.scss"></style>
